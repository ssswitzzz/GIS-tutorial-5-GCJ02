export interface Point {
  x: number;
  y: number;
}

export type PointTuple = readonly [number, number];
export type PointLike = Point | PointTuple;

const BORDER_Y_MIN = -120;
const BORDER_Y_MAX = 1200;
const BORDER_STEP = 10;
const CLIP_LEFT_X = -400;
const CLIP_RIGHT_X = 2320;

/**
 * Smooth diagonal S-curve dividing 境内 (left) and 境外 (right) in 1920x1080 space,
 * passing exactly through (960, 540).
 */
export function getBorderX(y: number): number {
  return 960 + 130 * Math.sin((y - 540) / 260) - 0.12 * (y - 540);
}

function toPoint(pt: PointLike): Point {
  return Array.isArray(pt) ? { x: pt[0], y: pt[1] } : (pt as Point);
}

/** Convert an array of points into an SVG path string (`M x y L ...`). */
export function pointsToSvgPath(pts: readonly PointLike[], closed = false): string {
  if (pts.length === 0) return '';
  const parts = pts.map((raw, idx) => {
    const p = toPoint(raw);
    const cmd = idx === 0 ? 'M' : 'L';
    return `${cmd} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  });
  return closed ? `${parts.join(' ')} Z` : parts.join(' ');
}

function buildBorderSamplePoints(): Point[] {
  const pts: Point[] = [];
  for (let y = BORDER_Y_MIN; y <= BORDER_Y_MAX; y += BORDER_STEP) {
    pts.push({ x: getBorderX(y), y });
  }
  return pts;
}

const BORDER_SAMPLE_POINTS = buildBorderSamplePoints();

/** SVG path string for the winding border line over y = -120..1200. */
export const BORDER_PATH: string = pointsToSvgPath(BORDER_SAMPLE_POINTS);

/** SVG clip polygon covering x = -400..getBorderX(y) for y = -120..1200 (境内). */
export const BORDER_LEFT_CLIP_PATH: string = pointsToSvgPath(
  [
    { x: CLIP_LEFT_X, y: BORDER_Y_MIN },
    ...BORDER_SAMPLE_POINTS,
    { x: CLIP_LEFT_X, y: BORDER_Y_MAX },
  ],
  true
);

/** SVG clip polygon covering x = getBorderX(y)..2320 for y = -120..1200 (境外). */
export const BORDER_RIGHT_CLIP_PATH: string = pointsToSvgPath(
  [
    { x: CLIP_RIGHT_X, y: BORDER_Y_MIN },
    ...BORDER_SAMPLE_POINTS,
    { x: CLIP_RIGHT_X, y: BORDER_Y_MAX },
  ],
  true
);

/**
 * Sample a Catmull-Rom spline so the continuous cross-border highway passes smoothly
 * through the exact control waypoints including (960, 540).
 */
function sampleCatmullRom(
  anchors: readonly PointTuple[],
  subdivisionsPerSegment = 8
): [number, number][] {
  const pts = anchors.map(([x, y]) => ({ x, y }));
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const steps = subdivisionsPerSegment;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.push([Number(x.toFixed(2)), Number(y.toFixed(2))]);
    }
  }
  const last = pts[pts.length - 1];
  out.push([last.x, last.y]);
  return out;
}

const ROAD_ANCHORS: readonly PointTuple[] = [
  [180, 820],
  [620, 650],
  [960, 540],
  [1340, 420],
  [1820, 260],
];

/** Smooth cross-border highway polyline crossing the border at (960, 540). */
export const CONTINUOUS_ROAD_POINTS: [number, number][] = sampleCatmullRom(ROAD_ANCHORS, 8);

/**
 * Split a polyline at its intersection with `borderXFn(y)`, returning domestic (left),
 * foreign (right), and the exact crossing point.
 */
export function splitRoadAtBorder(
  pts: readonly PointLike[],
  borderXFn: (y: number) => number = getBorderX
): { domestic: Point[]; foreign: Point[]; crossPoint: Point } {
  const normalized = pts.map(toPoint);
  if (normalized.length === 0) {
    const fallback = { x: borderXFn(540), y: 540 };
    return { domestic: [], foreign: [], crossPoint: fallback };
  }

  const domestic: Point[] = [];
  const foreign: Point[] = [];
  let crossPoint: Point | null = null;

  const sideOf = (p: Point) => p.x - borderXFn(p.y);

  for (let i = 0; i < normalized.length; i++) {
    const curr = normalized[i];
    const dCurr = sideOf(curr);

    if (crossPoint === null) {
      if (i > 0) {
        const prev = normalized[i - 1];
        const dPrev = sideOf(prev);
        if ((dPrev < 0 && dCurr >= 0) || (dPrev > 0 && dCurr <= 0)) {
          let lo = 0;
          let hi = 1;
          for (let iter = 0; iter < 24; iter++) {
            const mid = 0.5 * (lo + hi);
            const mx = prev.x + (curr.x - prev.x) * mid;
            const my = prev.y + (curr.y - prev.y) * mid;
            const dMid = mx - borderXFn(my);
            if ((dPrev < 0 && dMid < 0) || (dPrev > 0 && dMid > 0)) {
              lo = mid;
            } else {
              hi = mid;
            }
          }
          const s = 0.5 * (lo + hi);
          crossPoint = {
            x: prev.x + (curr.x - prev.x) * s,
            y: prev.y + (curr.y - prev.y) * s,
          };
          domestic.push(crossPoint);
          foreign.push(crossPoint);
        }
      }

      if (crossPoint === null) {
        if (dCurr <= 0) {
          domestic.push(curr);
        } else {
          foreign.push(curr);
        }
      } else {
        if (Math.hypot(curr.x - crossPoint.x, curr.y - crossPoint.y) > 1e-4) {
          if (dCurr <= 0) {
            domestic.push(curr);
          } else {
            foreign.push(curr);
          }
        }
      }
    } else {
      if (dCurr <= 0) {
        domestic.push(curr);
      } else {
        foreign.push(curr);
      }
    }
  }

  if (crossPoint === null) {
    crossPoint = { x: borderXFn(540), y: 540 };
  }

  return { domestic, foreign, crossPoint };
}

/** Clear lateral shift applied to domestic (境内) GCJ-02 features relative to WGS-84. */
export const GCJ_BORDER_SHIFT = { dx: -76, dy: -52 } as const;

const DEG2RAD = Math.PI / 180;

/**
 * Orthographic 3D sphere projection for WGS-84 wireframe globe.
 * Viewer looks toward (lat = tiltLatDeg, lon = -rotLonDeg).
 */
export function projectGlobePoint(
  latDeg: number,
  lonDeg: number,
  rotLonDeg: number,
  tiltLatDeg: number,
  cx: number,
  cy: number,
  radius: number
): { x: number; y: number; visible: boolean; z: number } {
  const lat = latDeg * DEG2RAD;
  const lon = (lonDeg + rotLonDeg) * DEG2RAD;
  const tilt = tiltLatDeg * DEG2RAD;

  const cosLat = Math.cos(lat);
  const x0 = cosLat * Math.sin(lon);
  const y0 = Math.sin(lat);
  const z0 = cosLat * Math.cos(lon);

  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const y1 = y0 * cosTilt - z0 * sinTilt;
  const z1 = y0 * sinTilt + z0 * cosTilt;

  return {
    x: cx + radius * x0,
    y: cy - radius * y1,
    visible: z1 >= 0,
    z: z1,
  };
}

/**
 * Smooth, diffeomorphic multi-frequency sine warp illustrating GCJ-02 non-linear
 * coordinate distortion in 1920x1080 space without self-folding.
 */
export function gcjApproxWarp(
  x: number,
  y: number,
  strength: number
): { x: number; y: number } {
  const u = (x - 960) / 480;
  const v = (y - 540) / 360;
  const dx =
    strength *
    (38 * Math.sin(u * 1.65 + 0.4) * Math.cos(v * 1.25 - 0.3) +
      16 * Math.sin((u + v) * 2.1) -
      28);
  const dy =
    strength *
    (32 * Math.cos(u * 1.35 - 0.5) * Math.sin(v * 1.55 + 0.2) +
      14 * Math.cos((u - v) * 1.9) -
      18);
  return {
    x: x + dx,
    y: y + dy,
  };
}
