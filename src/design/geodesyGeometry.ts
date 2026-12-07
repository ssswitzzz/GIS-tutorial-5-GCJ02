import { Point, pointsToSvgPath } from './borderGeometry';

const DEG2RAD = Math.PI / 180;

export const CGCS2000_PARAMS = {
  a: '6,378,137\\,\\text{m}',
  invF: '298.257222101',
  name: 'CGCS2000',
  fullName: '2000国家大地坐标系',
} as const;

/**
 * Smooth deterministic closed SVG path morphing from rugged topography
 * (`roughAmp` in px) -> undulating geoid (`geoidAmp` in px) -> exact ellipse `(rx, ry)`.
 */
export function generateEarthApproximationPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  roughAmp: number,
  geoidAmp: number,
  samples = 240
): string {
  const pts: Point[] = [];
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    const geoidDelta =
      geoidAmp *
      (0.45 * Math.sin(3 * theta + 0.5) +
        0.35 * Math.cos(4 * theta - 0.8) +
        0.25 * Math.sin(5 * theta + 1.4));
    const roughDelta =
      roughAmp *
      (0.42 * Math.sin(7 * theta + 0.3) +
        0.3 * Math.cos(11 * theta - 1.1) +
        0.18 * Math.sin(17 * theta + 0.7) +
        0.12 * Math.cos(23 * theta + 2.0));
    const delta = geoidDelta + roughDelta;
    pts.push({
      x: cx + (rx + delta) * Math.cos(theta),
      y: cy + (ry + delta) * Math.sin(theta),
    });
  }
  return pointsToSvgPath(pts, true);
}

/**
 * Orthographic projection of an oblate ellipsoid surface point whose outer limb
 * matches the exact ellipse `(cx, cy, rx, ry)` for any `rotLonDeg` and `tiltLatDeg`.
 */
export function projectEllipsoidPoint(
  latDeg: number,
  lonDeg: number,
  rotLonDeg: number,
  tiltLatDeg: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): { x: number; y: number; visible: boolean; z: number } {
  const lat = latDeg * DEG2RAD;
  const lon = (lonDeg + rotLonDeg) * DEG2RAD;
  const tilt = tiltLatDeg * DEG2RAD;

  const cosLat = Math.cos(lat);
  const nx = cosLat * Math.sin(lon);
  const ny0 = Math.sin(lat);
  const nz0 = cosLat * Math.cos(lon);

  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const ny = ny0 * cosTilt - nz0 * sinTilt;
  const nz = ny0 * sinTilt + nz0 * cosTilt;

  return {
    x: cx + rx * nx,
    y: cy - ry * ny,
    visible: nz >= 0,
    z: nz,
  };
}

/**
 * Project a right-handed geocentric 3D vector `(vx, vy, vz)` into 2D screen space:
 * - X (1,0,0): prime meridian x equator
 * - Y (0,1,0): 90 deg E x equator
 * - Z (0,0,1): north pole
 */
export function projectAxis3D(
  vx: number,
  vy: number,
  vz: number,
  rotLonDeg: number,
  tiltLatDeg: number,
  cx: number,
  cy: number,
  scale: number
): { x: number; y: number; z: number } {
  const rot = rotLonDeg * DEG2RAD;
  const tilt = tiltLatDeg * DEG2RAD;

  const cosRot = Math.cos(rot);
  const sinRot = Math.sin(rot);

  const nx = vx * sinRot + vy * cosRot;
  const nz0 = vx * cosRot - vy * sinRot;
  const ny0 = vz;

  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const ny = ny0 * cosTilt - nz0 * sinTilt;
  const nz = ny0 * sinTilt + nz0 * cosTilt;

  return {
    x: cx + scale * nx,
    y: cy - scale * ny,
    z: nz,
  };
}

interface ProjectedSample {
  x: number;
  y: number;
  visible: boolean;
  z: number;
}

function splitVisibilityPaths(
  samples: ProjectedSample[],
  closedLoop: boolean
): { front: string[]; back: string[] } {
  const front: string[] = [];
  const back: string[] = [];

  if (samples.length < 2) {
    return { front, back };
  }

  let currentRun: Point[] = [];
  let currentVisible = samples[0].visible;

  const flushRun = () => {
    if (currentRun.length >= 2) {
      const path = pointsToSvgPath(currentRun);
      if (currentVisible) {
        front.push(path);
      } else {
        back.push(path);
      }
    }
    currentRun = [];
  };

  currentRun.push({ x: samples[0].x, y: samples[0].y });

  const limit = closedLoop ? samples.length : samples.length - 1;
  for (let i = 0; i < limit; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % samples.length];

    if (a.visible === b.visible) {
      currentRun.push({ x: b.x, y: b.y });
    } else {
      const denom = a.z - b.z;
      const frac = Math.abs(denom) > 1e-6 ? a.z / denom : 0.5;
      const t = Math.max(0, Math.min(1, frac));
      const cross: Point = {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
      currentRun.push(cross);
      flushRun();
      currentVisible = b.visible;
      currentRun.push(cross, { x: b.x, y: b.y });
    }
  }
  flushRun();

  return { front, back };
}

export interface EllipsoidWireframePaths {
  frontMeridians: string[];
  backMeridians: string[];
  frontParallels: string[];
  backParallels: string[];
  equatorFront: string[];
  equatorBack: string[];
  primeMeridianFront: string[];
  primeMeridianBack: string[];
  outlinePath: string;
}

/**
 * Build front/back SVG path lists for meridians (`lon` every 30 deg),
 * parallels (`lat` in [-60, -30, 0, 30, 60]), equator, prime meridian,
 * and outer silhouette ellipse.
 */
export function buildEllipsoidWireframe(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotLonDeg: number,
  tiltLatDeg: number
): EllipsoidWireframePaths {
  const frontMeridians: string[] = [];
  const backMeridians: string[] = [];
  const primeMeridianFront: string[] = [];
  const primeMeridianBack: string[] = [];

  for (let lon = -150; lon <= 180; lon += 30) {
    const samples: ProjectedSample[] = [];
    for (let lat = -90; lat <= 90; lat += 3) {
      samples.push(
        projectEllipsoidPoint(lat, lon, rotLonDeg, tiltLatDeg, cx, cy, rx, ry)
      );
    }
    const { front, back } = splitVisibilityPaths(samples, false);
    frontMeridians.push(...front);
    backMeridians.push(...back);
    if (lon === 0) {
      primeMeridianFront.push(...front);
      primeMeridianBack.push(...back);
    }
  }

  const frontParallels: string[] = [];
  const backParallels: string[] = [];
  const equatorFront: string[] = [];
  const equatorBack: string[] = [];

  for (const lat of [-60, -30, 0, 30, 60]) {
    const samples: ProjectedSample[] = [];
    for (let lon = 0; lon < 360; lon += 4) {
      samples.push(
        projectEllipsoidPoint(lat, lon, rotLonDeg, tiltLatDeg, cx, cy, rx, ry)
      );
    }
    const { front, back } = splitVisibilityPaths(samples, true);
    frontParallels.push(...front);
    backParallels.push(...back);
    if (lat === 0) {
      equatorFront.push(...front);
      equatorBack.push(...back);
    }
  }

  const outlinePath = generateEarthApproximationPath(cx, cy, rx, ry, 0, 0, 180);

  return {
    frontMeridians,
    backMeridians,
    frontParallels,
    backParallels,
    equatorFront,
    equatorBack,
    primeMeridianFront,
    primeMeridianBack,
    outlinePath,
  };
}
