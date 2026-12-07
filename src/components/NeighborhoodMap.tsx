import React from 'react';
import { Point } from '../design/borderGeometry';
import { seededRandom, seededVector } from '../design/gcj02Math';
import { COLORS, TYPOGRAPHY } from '../design/tokens';

export interface NeighborhoodMapProps {
  /** 0 = clean ordered streets, 1 = soothing discrete segment/dot drift. */
  chaosMix?: number;
  /** Coherent local shift (px) applied to displayed geometry relative to true WGS-84 ghost. */
  smoothShift?: { dx: number; dy: number };
  /** Gentle long-wavelength smooth warp factor (0..1) preserving relative topology. */
  smoothWaveMix?: number;
  /** Short-wavelength steep sinusoidal fold factor (0..1) causing grid/road crossings. */
  foldMix?: number;
  /** Show faint dashed WGS-84 true geometry underneath. */
  showTrueGhost?: boolean;
  /** Show offset vectors from true anchors to displaced vertices. */
  showOffsetArrows?: boolean;
  /** Arrow style: wildly different directions ('random') or coherent parallel ('smooth'). */
  arrowMode?: 'random' | 'smooth';
  /** Normalized navigation drive progress along main route (0..1). */
  navProgress?: number;
  /** Show phone GPS position marker. */
  showGpsDot?: boolean;
  /** 0 = true WGS-84 GPS position on ghost road, 1 = shifted by `smoothShift` onto map road. */
  gpsShiftMix?: number;
  /** Show callout highlighting that the left-side mall flipped across the avenue. */
  showMallFlipCallout?: boolean;
  /** Show overpass callout badge. */
  showOverpassBadge?: boolean;
  /** Uniform scale of the map card around center (960, 524). */
  scale?: number;
  /** Horizontal translation of the map card (px). */
  offsetX?: number;
  /** Vertical translation of the map card (px). */
  offsetY?: number;
  /** Overall opacity of the map card. */
  opacity?: number;
  children?: React.ReactNode;
}

const FRAME_X = 160;
const FRAME_Y = 148;
const FRAME_W = 1600;
const FRAME_H = 752;
const CENTER_X = 960;
const CENTER_Y = 524;

function sampleSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    pts.push({
      x: x1 + (x2 - x1) * u,
      y: y1 + (y2 - y1) * u,
    });
  }
  return pts;
}

function sampleCubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  count: number
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const inv = 1 - u;
    const a = inv * inv * inv;
    const b = 3 * inv * inv * u;
    const c = 3 * inv * u * u;
    const d = u * u * u;
    pts.push({
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
    });
  }
  return pts;
}

/** Catmull-Rom to cubic Bezier smooth SVG path for silky curved roads & fold lines. */
function pointsToSmoothSvgPath(pts: readonly Point[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }
  const cmds: string[] = [`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    cmds.push(
      `C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
    );
  }
  return cmds.join(' ');
}

// Primary S-to-N arterial avenue
const MAIN_AVENUE: readonly Point[] = sampleSegment(935, 865, 985, 185, 16);
// Secondary parallel streets
const WEST_STREET: readonly Point[] = sampleSegment(610, 865, 650, 185, 12);
const EAST_STREET: readonly Point[] = sampleSegment(1265, 865, 1305, 185, 12);

// Cross-streets
const NORTH_CROSS: readonly Point[] = sampleSegment(240, 330, 1680, 330, 14);
const MID_CROSS: readonly Point[] = sampleSegment(240, 560, 1680, 560, 14);
const SOUTH_CROSS: readonly Point[] = sampleSegment(240, 745, 1680, 745, 14);

// Genuine two-level overpass at (974, 330):
// 1) Elevated viaduct carrying MAIN_AVENUE cleanly above NORTH_CROSS (y = 212..452)
const OVERPASS_DECK: readonly Point[] = sampleSegment(983, 212, 965, 452, 8);
// 2) NE directional slip ramp: tangent to MAIN_AVENUE at (982, 222), tangent to NORTH_CROSS at (1112, 330)
const OVERPASS_RAMP_NE: readonly Point[] = sampleCubicBezier(
  { x: 982, y: 222 },
  { x: 977, y: 296 },
  { x: 1036, y: 330 },
  { x: 1112, y: 330 },
  10
);
// 3) SW directional slip ramp: tangent to NORTH_CROSS at (836, 330), tangent to MAIN_AVENUE at (966, 442)
const OVERPASS_RAMP_SW: readonly Point[] = sampleCubicBezier(
  { x: 836, y: 330 },
  { x: 914, y: 330 },
  { x: 971, y: 365 },
  { x: 966, y: 442 },
  10
);

// Navigation route: enters south on MAIN_AVENUE -> turns east on NORTH_CROSS
const NAV_ROUTE_TRUE: readonly Point[] = [
  ...sampleSegment(939, 820, 974, 330, 12),
  ...sampleSegment(974, 330, 1520, 330, 10).slice(1),
];

// Mall sits cleanly on the LEFT (west) side of MAIN_AVENUE
const MALL_RECT = { x: 720, y: 410, w: 144, h: 98 } as const;
const MALL_CENTER_TRUE: Point = {
  x: MALL_RECT.x + MALL_RECT.w / 2,
  y: MALL_RECT.y + MALL_RECT.h / 2,
};

// Residential / urban context parcels (non-landmark filler blocks rendered as curated courtyard clusters)
const RESIDENTIAL_CLUSTERS: ReadonlyArray<{
  x: number;
  y: number;
  w: number;
  h: number;
  buildings: ReadonlyArray<{ bx: number; by: number; bw: number; bh: number }>;
}> = [
  {
    x: 315,
    y: 196,
    w: 245,
    h: 98,
    buildings: [
      { bx: 18, by: 16, bw: 92, bh: 28 },
      { bx: 132, by: 16, bw: 92, bh: 28 },
      { bx: 18, by: 56, bw: 120, bh: 26 },
      { bx: 156, by: 56, bw: 68, bh: 26 },
    ],
  },
  {
    x: 325,
    y: 598,
    w: 230,
    h: 112,
    buildings: [
      { bx: 16, by: 16, bw: 86, bh: 32 },
      { bx: 124, by: 16, bw: 88, bh: 32 },
      { bx: 16, by: 64, bw: 196, bh: 30 },
    ],
  },
  {
    x: 1358,
    y: 194,
    w: 235,
    h: 98,
    buildings: [
      { bx: 18, by: 16, bw: 90, bh: 26 },
      { bx: 128, by: 16, bw: 88, bh: 26 },
      { bx: 30, by: 56, bw: 174, bh: 26 },
    ],
  },
  {
    x: 1358,
    y: 394,
    w: 235,
    h: 128,
    buildings: [
      { bx: 18, by: 18, bw: 90, bh: 38 },
      { bx: 126, by: 18, bw: 90, bh: 38 },
      { bx: 18, by: 72, bw: 90, bh: 38 },
      { bx: 126, by: 72, bw: 90, bh: 38 },
    ],
  },
  {
    x: 1362,
    y: 596,
    w: 230,
    h: 114,
    buildings: [
      { bx: 20, by: 18, bw: 190, bh: 28 },
      { bx: 20, by: 62, bw: 84, bh: 34 },
      { bx: 124, by: 62, bw: 86, bh: 34 },
    ],
  },
];

function evalPolylineAt(
  pts: readonly Point[],
  tNorm: number
): { pt: Point; angleDeg: number } {
  if (pts.length === 0) return { pt: { x: 0, y: 0 }, angleDeg: 0 };
  if (pts.length === 1) return { pt: pts[0], angleDeg: 0 };
  const clamped = Math.max(0, Math.min(1, tNorm));
  const lengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lengths.push(total);
  }
  const target = clamped * total;
  let seg = 0;
  while (seg < lengths.length - 2 && lengths[seg + 1] < target) {
    seg++;
  }
  const segLen = Math.max(1e-4, lengths[seg + 1] - lengths[seg]);
  const frac = (target - lengths[seg]) / segLen;
  const a = pts[seg];
  const b = pts[seg + 1];
  return {
    pt: {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
    },
    angleDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
}

interface DriftSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cxTrue: number;
  cyTrue: number;
  cxDisp: number;
  cyDisp: number;
}

export const NeighborhoodMap: React.FC<NeighborhoodMapProps> = ({
  chaosMix = 0,
  smoothShift = { dx: 0, dy: 0 },
  smoothWaveMix = 0,
  foldMix = 0,
  showTrueGhost = false,
  showOffsetArrows = false,
  arrowMode = 'random',
  navProgress = 0,
  showGpsDot = false,
  gpsShiftMix = 0,
  showMallFlipCallout = false,
  showOverpassBadge = false,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  opacity = 1,
  children,
}) => {
  // Smooth continuous transformation (used for continuous curves & fold mode, without jagged chaos)
  const transformSmoothOnly = (p: Point): Point => {
    const waveDx =
      smoothWaveMix *
      (36 * Math.sin((p.y - CENTER_Y) / 185 + 0.5) +
        18 * Math.cos((p.x - CENTER_X) / 340 - 0.3));
    const waveDy =
      smoothWaveMix *
      (28 * Math.cos((p.x - CENTER_X) / 230 - 0.25) +
        14 * Math.sin((p.y - CENTER_Y) / 260 + 0.4));

    const foldDx = foldMix * 190 * Math.sin((p.y - CENTER_Y) / 56);
    const foldDy = foldMix * 68 * Math.sin((p.x - CENTER_X) / 72);

    return {
      x: p.x + smoothShift.dx + waveDx + foldDx,
      y: p.y + smoothShift.dy + waveDy + foldDy,
    };
  };

  // Soothing discrete segment builder: breaks a polyline into rounded short segments that gently
  // drift apart with small rotation & center dot when chaosMix > 0, never forming spiky zigzags.
  const buildDiscreteSegments = (
    pts: readonly Point[],
    seed: number,
    chaosAmp: number
  ): DriftSegment[] => {
    const segs: DriftSegment[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = transformSmoothOnly(pts[i]);
      const b = transformSmoothOnly(pts[i + 1]);
      const cxTrue = (a.x + b.x) / 2;
      const cyTrue = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const baseLen = Math.hypot(dx, dy);
      const shrink = 1 - 0.16 * chaosMix;
      const halfX = (dx * shrink) / 2;
      const halfY = (dy * shrink) / 2;

      const v = seededVector(i, seed);
      const rotRad =
        chaosMix * (seededRandom(seed + i * 19 + 5) - 0.5) * 0.56; // +/- ~16 deg
      const cosR = Math.cos(rotRad);
      const sinR = Math.sin(rotRad);
      const rx = halfX * cosR - halfY * sinR;
      const ry = halfX * sinR + halfY * cosR;

      const dispX = cxTrue + chaosMix * chaosAmp * v.dx;
      const dispY = cyTrue + chaosMix * chaosAmp * v.dy;

      if (baseLen > 0.5) {
        segs.push({
          x1: dispX - rx,
          y1: dispY - ry,
          x2: dispX + rx,
          y2: dispY + ry,
          cxTrue,
          cyTrue,
          cxDisp: dispX,
          cyDisp: dispY,
        });
      }
    }
    return segs;
  };

  const mainAvenueSmooth = MAIN_AVENUE.map(transformSmoothOnly);
  const westStreetSmooth = WEST_STREET.map(transformSmoothOnly);
  const eastStreetSmooth = EAST_STREET.map(transformSmoothOnly);
  const northCrossSmooth = NORTH_CROSS.map(transformSmoothOnly);
  const midCrossSmooth = MID_CROSS.map(transformSmoothOnly);
  const southCrossSmooth = SOUTH_CROSS.map(transformSmoothOnly);
  const overpassDeckSmooth = OVERPASS_DECK.map(transformSmoothOnly);
  const overpassRampNeSmooth = OVERPASS_RAMP_NE.map(transformSmoothOnly);
  const overpassRampSwSmooth = OVERPASS_RAMP_SW.map(transformSmoothOnly);
  const navRouteSmooth = NAV_ROUTE_TRUE.map(transformSmoothOnly);

  const mainAvenueSegs = buildDiscreteSegments(MAIN_AVENUE, 101, 64);
  const westStreetSegs = buildDiscreteSegments(WEST_STREET, 202, 42);
  const eastStreetSegs = buildDiscreteSegments(EAST_STREET, 303, 42);
  const northCrossSegs = buildDiscreteSegments(NORTH_CROSS, 404, 34);
  const midCrossSegs = buildDiscreteSegments(MID_CROSS, 505, 38);
  const southCrossSegs = buildDiscreteSegments(SOUTH_CROSS, 606, 38);
  const overpassDeckSegs = buildDiscreteSegments(OVERPASS_DECK, 707, 46);
  const overpassRampNeSegs = buildDiscreteSegments(OVERPASS_RAMP_NE, 808, 44);
  const overpassRampSwSegs = buildDiscreteSegments(OVERPASS_RAMP_SW, 909, 44);
  const navRouteSegs = buildDiscreteSegments(NAV_ROUTE_TRUE, 950, 56);

  // Landmarks smooth centers
  const parkCenter = (() => {
    const p = transformSmoothOnly({ x: 437.5, y: 442.5 });
    const v = seededVector(1, 1210);
    return {
      x: p.x + chaosMix * 24 * v.dx,
      y: p.y + chaosMix * 24 * v.dy,
    };
  })();

  const hospitalCenter = (() => {
    const p = transformSmoothOnly({ x: 774.5, y: 658 });
    const v = seededVector(2, 1220);
    return {
      x: p.x + chaosMix * 28 * v.dx,
      y: p.y + chaosMix * 26 * v.dy,
    };
  })();

  const officeCenter = (() => {
    const p = transformSmoothOnly({ x: 1135, y: 459 });
    const v = seededVector(3, 1230);
    return {
      x: p.x + chaosMix * 26 * v.dx,
      y: p.y + chaosMix * 26 * v.dy,
    };
  })();

  // Mall glides smoothly along a gentle curved arc from left of avenue (792, 459)
  // to open southern courtyard (1135, 650), staying completely clear of 办公区
  const mallBase = transformSmoothOnly(MALL_CENTER_TRUE);
  const mallPos: Point = {
    x: mallBase.x + chaosMix * 343,
    y:
      mallBase.y +
      chaosMix * 191 -
      Math.sin(chaosMix * Math.PI) * 34,
  };
  const mallRotDeg = chaosMix * 4;

  // Navigation car position
  const carContinuous = evalPolylineAt(navRouteSmooth, navProgress);
  const carTrue = evalPolylineAt(NAV_ROUTE_TRUE, navProgress);
  const carChaos = (() => {
    const idx = Math.min(
      navRouteSegs.length - 1,
      Math.max(0, Math.floor(navProgress * navRouteSegs.length))
    );
    const seg = navRouteSegs[idx];
    if (!seg) return carContinuous;
    return {
      pt: { x: seg.cxDisp, y: seg.cyDisp },
      angleDeg:
        (Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1) * 180) / Math.PI,
    };
  })();
  const carDisplay = {
    pt: {
      x:
        carContinuous.pt.x +
        chaosMix * (carChaos.pt.x - carContinuous.pt.x),
      y:
        carContinuous.pt.y +
        chaosMix * (carChaos.pt.y - carContinuous.pt.y),
    },
    angleDeg:
      carContinuous.angleDeg +
      chaosMix * (carChaos.angleDeg - carContinuous.angleDeg),
  };

  const gpsDotPos: Point = {
    x:
      carTrue.pt.x +
      gpsShiftMix * (carContinuous.pt.x - carTrue.pt.x),
    y:
      carTrue.pt.y +
      gpsShiftMix * (carContinuous.pt.y - carTrue.pt.y),
  };

  // Sampled offset arrows (restrained, clear count)
  const arrowAnchors: ReadonlyArray<{
    truePt: Point;
    dispPt: Point;
  }> =
    arrowMode === 'random'
      ? [
          {
            truePt: {
              x: mainAvenueSegs[3]?.cxTrue ?? 945,
              y: mainAvenueSegs[3]?.cyTrue ?? 720,
            },
            dispPt: {
              x: mainAvenueSegs[3]?.cxDisp ?? 945,
              y: mainAvenueSegs[3]?.cyDisp ?? 720,
            },
          },
          {
            truePt: {
              x: mainAvenueSegs[8]?.cxTrue ?? 960,
              y: mainAvenueSegs[8]?.cyTrue ?? 520,
            },
            dispPt: {
              x: mainAvenueSegs[8]?.cxDisp ?? 960,
              y: mainAvenueSegs[8]?.cyDisp ?? 520,
            },
          },
          {
            truePt: {
              x: mainAvenueSegs[13]?.cxTrue ?? 976,
              y: mainAvenueSegs[13]?.cyTrue ?? 305,
            },
            dispPt: {
              x: mainAvenueSegs[13]?.cxDisp ?? 976,
              y: mainAvenueSegs[13]?.cyDisp ?? 305,
            },
          },
          {
            truePt: {
              x: northCrossSegs[10]?.cxTrue ?? 1300,
              y: northCrossSegs[10]?.cyTrue ?? 330,
            },
            dispPt: {
              x: northCrossSegs[10]?.cxDisp ?? 1300,
              y: northCrossSegs[10]?.cyDisp ?? 330,
            },
          },
        ]
      : [
          { truePt: WEST_STREET[3], dispPt: westStreetSmooth[3] },
          { truePt: MAIN_AVENUE[2], dispPt: mainAvenueSmooth[2] },
          { truePt: MAIN_AVENUE[8], dispPt: mainAvenueSmooth[8] },
          { truePt: MAIN_AVENUE[14], dispPt: mainAvenueSmooth[14] },
          { truePt: MALL_CENTER_TRUE, dispPt: mallPos },
          { truePt: NORTH_CROSS[11], dispPt: northCrossSmooth[11] },
          { truePt: SOUTH_CROSS[11], dispPt: southCrossSmooth[11] },
        ];

  const viaductTopAnchor = overpassDeckSmooth[1] ?? { x: 981, y: 242 };
  const continuousFade = Math.max(0, 1 - chaosMix * 2.8);
  const discreteFade = Math.min(1, chaosMix * 2.8);
  const secondaryOpacity = 1 - chaosMix * 0.56;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        pointerEvents: 'none',
        transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
        transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
        fontFamily: TYPOGRAPHY.serifFamily,
      }}
    >
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <clipPath id="neighborhood-map-clip">
            <rect
              x={FRAME_X}
              y={FRAME_Y}
              width={FRAME_W}
              height={FRAME_H}
              rx={18}
            />
          </clipPath>
          <marker
            id="nb-arrow-red"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={COLORS.brickRed} />
          </marker>
          <marker
            id="nb-arrow-sage"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={COLORS.sage} />
          </marker>
        </defs>

        {/* Warm paper map frame */}
        <rect
          x={FRAME_X}
          y={FRAME_Y}
          width={FRAME_W}
          height={FRAME_H}
          rx={18}
          fill="#FAF6EE"
          stroke="rgba(31, 36, 33, 0.2)"
          strokeWidth={2}
        />

        <g clipPath="url(#neighborhood-map-clip)">
          {/* Subtle coordinate grid inside map (warps smoothly with sinusoidal field) */}
          {Array.from({ length: 13 }).map((_, idx) => {
            const gx = FRAME_X + (idx + 1) * 120;
            const pts = sampleSegment(gx, FRAME_Y - 40, gx, FRAME_Y + FRAME_H + 40, 12).map(
              transformSmoothOnly
            );
            return (
              <path
                key={`vg-${idx}`}
                d={pointsToSmoothSvgPath(pts)}
                fill="none"
                stroke={
                  smoothWaveMix > 0.05
                    ? 'rgba(31, 36, 33, 0.09)'
                    : 'rgba(31, 36, 33, 0.045)'
                }
                strokeWidth={1.1}
              />
            );
          })}
          {Array.from({ length: 7 }).map((_, idx) => {
            const gy = FRAME_Y + (idx + 1) * 100;
            const pts = sampleSegment(FRAME_X - 40, gy, FRAME_X + FRAME_W + 40, gy, 14).map(
              transformSmoothOnly
            );
            return (
              <path
                key={`hg-${idx}`}
                d={pointsToSmoothSvgPath(pts)}
                fill="none"
                stroke={
                  smoothWaveMix > 0.05
                    ? 'rgba(31, 36, 33, 0.09)'
                    : 'rgba(31, 36, 33, 0.045)'
                }
                strokeWidth={1.1}
              />
            );
          })}

          {/* Optional faint WGS-84 true ghost layer underneath */}
          {showTrueGhost && (
            <g opacity={0.3}>
              <rect
                x={MALL_RECT.x}
                y={MALL_RECT.y}
                width={MALL_RECT.w}
                height={MALL_RECT.h}
                rx={12}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={2}
                strokeDasharray="6 5"
              />
              <path
                d={pointsToSmoothSvgPath(MAIN_AVENUE)}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={7}
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
              <path
                d={pointsToSmoothSvgPath(NORTH_CROSS)}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={4.5}
                strokeDasharray="8 6"
              />
              <path
                d={pointsToSmoothSvgPath(MID_CROSS)}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={4.5}
                strokeDasharray="8 6"
              />
              <path
                d={pointsToSmoothSvgPath(NAV_ROUTE_TRUE)}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={3}
                strokeDasharray="5 5"
              />
            </g>
          )}

          {/* 1. Curated Residential Courtyard Clusters (low-contrast architectural filler) */}
          <g opacity={1 - chaosMix * 0.4}>
            {RESIDENTIAL_CLUSTERS.map((cluster, idx) => {
              const cp = transformSmoothOnly({
                x: cluster.x + cluster.w / 2,
                y: cluster.y + cluster.h / 2,
              });
              const v = seededVector(idx + 20, 1400 + idx);
              const ox = cp.x - cluster.w / 2 + chaosMix * 20 * v.dx;
              const oy = cp.y - cluster.h / 2 + chaosMix * 20 * v.dy;
              return (
                <g key={`res-${idx}`} transform={`translate(${ox}, ${oy})`}>
                  <rect
                    x={0}
                    y={0}
                    width={cluster.w}
                    height={cluster.h}
                    rx={12}
                    fill="rgba(228, 222, 201, 0.42)"
                    stroke="rgba(31, 36, 33, 0.08)"
                    strokeWidth={1.2}
                  />
                  {/* Thin courtyard green strip */}
                  <rect
                    x={14}
                    y={cluster.h / 2 - 4}
                    width={cluster.w - 28}
                    height={8}
                    rx={4}
                    fill="rgba(94, 122, 107, 0.16)"
                  />
                  {cluster.buildings.map((b, bi) => (
                    <g key={`rb-${bi}`}>
                      <rect
                        x={b.bx + 3}
                        y={b.by + 3}
                        width={b.bw}
                        height={b.bh}
                        rx={5}
                        fill="rgba(31, 36, 33, 0.06)"
                      />
                      <rect
                        x={b.bx}
                        y={b.by}
                        width={b.bw}
                        height={b.bh}
                        rx={5}
                        fill="#ECE5D3"
                        stroke="rgba(31, 36, 33, 0.14)"
                        strokeWidth={1}
                      />
                    </g>
                  ))}
                </g>
              );
            })}
          </g>

          {/* 2. Park Landmark (街心公园: meandering footpath + pond + tree canopies) */}
          <g
            transform={`translate(${parkCenter.x - 122.5}, ${parkCenter.y - 77.5})`}
            opacity={1 - chaosMix * 0.25}
          >
            <rect
              x={0}
              y={0}
              width={245}
              height={155}
              rx={16}
              fill="#DCE5D7"
              stroke="rgba(94, 122, 107, 0.38)"
              strokeWidth={1.6}
            />
            {/* Calm pond */}
            <ellipse
              cx={176}
              cy={58}
              rx={42}
              ry={26}
              fill="rgba(78, 101, 122, 0.22)"
              stroke="rgba(78, 101, 122, 0.45)"
              strokeWidth={1.5}
            />
            {/* Meandering garden footpath */}
            <path
              d="M 18 122 Q 72 44, 130 92 T 228 110"
              fill="none"
              stroke="#F7F3EB"
              strokeWidth={7}
              strokeLinecap="round"
            />
            <path
              d="M 18 122 Q 72 44, 130 92 T 228 110"
              fill="none"
              stroke="rgba(94, 122, 107, 0.28)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            {/* Tree canopies */}
            {[
              { tx: 42, ty: 38, r: 16, c: '#7C9984' },
              { tx: 64, ty: 28, r: 12, c: '#8BA692' },
              { tx: 108, ty: 34, r: 14, c: '#74917C' },
              { tx: 46, ty: 120, r: 15, c: '#83A08B' },
              { tx: 196, ty: 124, r: 16, c: '#74917C' },
            ].map((tree, ti) => (
              <g key={`tr-${ti}`}>
                <circle
                  cx={tree.tx + 2}
                  cy={tree.ty + 3}
                  r={tree.r}
                  fill="rgba(31, 36, 33, 0.08)"
                />
                <circle
                  cx={tree.tx}
                  cy={tree.ty}
                  r={tree.r}
                  fill={tree.c}
                  opacity={0.78}
                />
              </g>
            ))}
            <rect
              x={68}
              y={60}
              width={110}
              height={34}
              rx={8}
              fill="rgba(247, 243, 235, 0.88)"
            />
            <text
              x={123}
              y={84}
              textAnchor="middle"
              fontSize={22}
              fontWeight={600}
              fill={COLORS.ink}
            >
              街心公园
            </text>
          </g>

          {/* 3. Community Hospital Landmark (社区医院: courtyard building + medical cross emblem) */}
          <g
            transform={`translate(${hospitalCenter.x - 92.5}, ${hospitalCenter.y - 54})`}
            opacity={1 - chaosMix * 0.25}
          >
            <rect
              x={0}
              y={0}
              width={185}
              height={108}
              rx={14}
              fill="#EFE9D7"
              stroke="rgba(31, 36, 33, 0.16)"
              strokeWidth={1.5}
            />
            {/* Hospital architectural footprint shadow & volume */}
            <rect
              x={17}
              y={17}
              width={154}
              height={76}
              rx={9}
              fill="rgba(31, 36, 33, 0.07)"
            />
            <rect
              x={14}
              y={14}
              width={154}
              height={76}
              rx={9}
              fill="#F7F1E3"
              stroke="rgba(31, 36, 33, 0.22)"
              strokeWidth={1.5}
            />
            {/* Medical cross emblem */}
            <circle
              cx={38}
              cy={52}
              r={14}
              fill="rgba(184, 74, 57, 0.12)"
              stroke={COLORS.brickRed}
              strokeWidth={1.3}
            />
            <path
              d="M 38 44 V 60 M 30 52 H 46"
              stroke={COLORS.brickRed}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <text
              x={106}
              y={60}
              textAnchor="middle"
              fontSize={22}
              fontWeight={600}
              fill={COLORS.ink}
            >
              社区医院
            </text>
          </g>

          {/* 4. Office District Landmark (办公区: twin architectural towers + skybridge) */}
          <g
            transform={`translate(${officeCenter.x - 90}, ${officeCenter.y - 61})`}
            opacity={1 - chaosMix * 0.25}
          >
            <rect
              x={0}
              y={0}
              width={180}
              height={122}
              rx={14}
              fill="#EAE4D3"
              stroke="rgba(31, 36, 33, 0.16)"
              strokeWidth={1.5}
            />
            {/* Skybridge */}
            <rect
              x={64}
              y={46}
              width={52}
              height={24}
              fill="#DCD6C6"
              stroke="rgba(78, 101, 122, 0.28)"
              strokeWidth={1.2}
            />
            {/* West & East twin towers with roof setbacks */}
            {[16, 102].map((tx, ti) => (
              <g key={`tw-${ti}`}>
                <rect
                  x={tx + 4}
                  y={18}
                  width={62}
                  height={88}
                  rx={7}
                  fill="rgba(31, 36, 33, 0.08)"
                />
                <rect
                  x={tx}
                  y={14}
                  width={62}
                  height={88}
                  rx={7}
                  fill="#F3EEE1"
                  stroke="rgba(78, 101, 122, 0.36)"
                  strokeWidth={1.5}
                />
                <rect
                  x={tx + 10}
                  y={24}
                  width={42}
                  height={68}
                  rx={4}
                  fill="rgba(78, 101, 122, 0.1)"
                  stroke="rgba(78, 101, 122, 0.24)"
                  strokeWidth={1}
                />
              </g>
            ))}
            <rect
              x={44}
              y={42}
              width={92}
              height={34}
              rx={8}
              fill="rgba(247, 243, 235, 0.9)"
            />
            <text
              x={90}
              y={66}
              textAnchor="middle"
              fontSize={22}
              fontWeight={600}
              fill={COLORS.ink}
            >
              办公区
            </text>
          </g>

          {/* 5. Secondary Parallel & Cross Streets (continuous when chaosMix ~ 0, soothing drift when > 0) */}
          <g opacity={secondaryOpacity}>
            {continuousFade > 0.01 && (
              <g opacity={continuousFade}>
                {[
                  { pts: westStreetSmooth, w: 12 },
                  { pts: eastStreetSmooth, w: 12 },
                  { pts: northCrossSmooth, w: 15 },
                  { pts: midCrossSmooth, w: 12 },
                  { pts: southCrossSmooth, w: 12 },
                ].map((road, idx) => (
                  <g key={`sec-${idx}`}>
                    <path
                      d={pointsToSmoothSvgPath(road.pts)}
                      fill="none"
                      stroke="rgba(31, 36, 33, 0.2)"
                      strokeWidth={road.w + 3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={pointsToSmoothSvgPath(road.pts)}
                      fill="none"
                      stroke="#EFE8D8"
                      strokeWidth={road.w}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
              </g>
            )}

            {discreteFade > 0.01 && (
              <g opacity={discreteFade}>
                {[
                  { segs: westStreetSegs, w: 11 },
                  { segs: eastStreetSegs, w: 11 },
                  { segs: northCrossSegs, w: 13 },
                  { segs: midCrossSegs, w: 11 },
                  { segs: southCrossSegs, w: 11 },
                ].map((road, rIdx) => (
                  <g key={`dsec-${rIdx}`}>
                    {road.segs.map((s, sIdx) => (
                      <g key={`ds-${rIdx}-${sIdx}`}>
                        <line
                          x1={s.x1}
                          y1={s.y1}
                          x2={s.x2}
                          y2={s.y2}
                          stroke="rgba(31, 36, 33, 0.22)"
                          strokeWidth={road.w + 2.5}
                          strokeLinecap="round"
                        />
                        <line
                          x1={s.x1}
                          y1={s.y1}
                          x2={s.x2}
                          y2={s.y2}
                          stroke="#EFE8D8"
                          strokeWidth={road.w}
                          strokeLinecap="round"
                        />
                        <circle
                          cx={s.cxDisp}
                          cy={s.cyDisp}
                          r={3}
                          fill="rgba(31, 36, 33, 0.28)"
                        />
                      </g>
                    ))}
                  </g>
                ))}
              </g>
            )}
          </g>

          {/* 6. Primary Arterial Avenue */}
          {continuousFade > 0.01 && (
            <g opacity={continuousFade}>
              <path
                d={pointsToSmoothSvgPath(mainAvenueSmooth)}
                fill="none"
                stroke={COLORS.inkMuted}
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={pointsToSmoothSvgPath(mainAvenueSmooth)}
                fill="none"
                stroke="#F4D38C"
                strokeWidth={18}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {discreteFade > 0.01 && (
            <g opacity={discreteFade}>
              {mainAvenueSegs.map((s, i) => (
                <g key={`dm-${i}`}>
                  {chaosMix > 0.15 && (
                    <line
                      x1={s.cxTrue}
                      y1={s.cyTrue}
                      x2={s.cxDisp}
                      y2={s.cyDisp}
                      stroke="rgba(184, 74, 57, 0.26)"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                  )}
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={COLORS.inkMuted}
                    strokeWidth={21}
                    strokeLinecap="round"
                  />
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke="#F4D38C"
                    strokeWidth={15}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={s.cxDisp}
                    cy={s.cyDisp}
                    r={4}
                    fill={chaosMix > 0.3 ? COLORS.brickRed : COLORS.inkMuted}
                    opacity={0.75}
                  />
                </g>
              ))}
            </g>
          )}

          {/* 7. Genuine Two-Level Overpass Interchange at (974, 330) */}
          {continuousFade > 0.01 && (
            <g opacity={continuousFade}>
              {/* Two strictly tangential directional ramps (rendered beneath elevated viaduct) */}
              {[overpassRampNeSmooth, overpassRampSwSmooth].map((rampPts, ri) => (
                <g key={`rmp-${ri}`}>
                  <path
                    d={pointsToSmoothSvgPath(rampPts)}
                    fill="none"
                    stroke={COLORS.slateBlue}
                    strokeWidth={14}
                    strokeLinecap="round"
                  />
                  <path
                    d={pointsToSmoothSvgPath(rampPts)}
                    fill="none"
                    stroke="#E5ECF1"
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                </g>
              ))}
              {/* Elevated bridge cast shadow across NORTH_CROSS */}
              <path
                d={pointsToSmoothSvgPath(
                  overpassDeckSmooth.map((p) => ({ x: p.x + 8, y: p.y + 8 }))
                )}
                fill="none"
                stroke="rgba(31, 36, 33, 0.16)"
                strokeWidth={32}
                strokeLinecap="round"
              />
              {/* Elevated viaduct parapet & deck */}
              <path
                d={pointsToSmoothSvgPath(overpassDeckSmooth)}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={30}
                strokeLinecap="round"
              />
              <path
                d={pointsToSmoothSvgPath(overpassDeckSmooth)}
                fill="none"
                stroke="#F2CD7E"
                strokeWidth={22}
                strokeLinecap="round"
              />
              <path
                d={pointsToSmoothSvgPath(overpassDeckSmooth)}
                fill="none"
                stroke="rgba(255, 253, 246, 0.85)"
                strokeWidth={2}
                strokeDasharray="8 7"
              />
            </g>
          )}

          {discreteFade > 0.01 && (
            <g opacity={discreteFade}>
              {[
                { segs: overpassRampNeSegs, w: 12, fill: '#E5ECF1' },
                { segs: overpassRampSwSegs, w: 12, fill: '#E5ECF1' },
                { segs: overpassDeckSegs, w: 22, fill: '#F2CD7E' },
              ].map((part, pIdx) => (
                <g key={`dov-${pIdx}`}>
                  {part.segs.map((s, sIdx) => (
                    <g key={`dovs-${pIdx}-${sIdx}`}>
                      <line
                        x1={s.x1}
                        y1={s.y1}
                        x2={s.x2}
                        y2={s.y2}
                        stroke={COLORS.slateBlue}
                        strokeWidth={part.w + 6}
                        strokeLinecap="round"
                      />
                      <line
                        x1={s.x1}
                        y1={s.y1}
                        x2={s.x2}
                        y2={s.y2}
                        stroke={part.fill}
                        strokeWidth={part.w}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={s.cxDisp}
                        cy={s.cyDisp}
                        r={3.5}
                        fill={COLORS.slateBlue}
                      />
                    </g>
                  ))}
                </g>
              ))}
            </g>
          )}

          {/* 8. Navigation Route */}
          {continuousFade > 0.01 && (
            <path
              d={pointsToSmoothSvgPath(navRouteSmooth)}
              fill="none"
              stroke={COLORS.sage}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.9 * continuousFade}
            />
          )}

          {discreteFade > 0.01 && (
            <g opacity={0.85 * discreteFade}>
              {navRouteSegs.map((s, idx) => (
                <g key={`dnav-${idx}`}>
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={chaosMix > 0.3 ? COLORS.brickRed : COLORS.sage}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={s.cxDisp}
                    cy={s.cyDisp}
                    r={4}
                    fill={chaosMix > 0.3 ? COLORS.brickRed : COLORS.sage}
                  />
                </g>
              ))}
            </g>
          )}

          {/* Curved dashed trajectory when Mall flips across avenue */}
          {chaosMix > 0.1 && (
            <path
              d={`M ${mallBase.x} ${mallBase.y} Q ${(mallBase.x + mallPos.x) / 2} ${Math.min(mallBase.y, mallPos.y) - 36}, ${mallPos.x} ${mallPos.y}`}
              fill="none"
              stroke={COLORS.brickRed}
              strokeWidth={2.2}
              strokeDasharray="6 5"
              opacity={Math.min(0.85, chaosMix * 1.1)}
              markerEnd="url(#nb-arrow-red)"
            />
          )}

          {/* 9. Shopping Mall Landmark (architectural footprint + entrance plaza + glass atrium skylight) */}
          <g
            transform={`translate(${mallPos.x}, ${mallPos.y}) rotate(${mallRotDeg})`}
          >
            {/* Entrance plaza & shadow */}
            <rect
              x={-MALL_RECT.w / 2 - 4}
              y={-MALL_RECT.h / 2 - 4}
              width={MALL_RECT.w + 8}
              height={MALL_RECT.h + 8}
              rx={16}
              fill="rgba(31, 36, 33, 0.08)"
            />
            <rect
              x={-MALL_RECT.w / 2}
              y={-MALL_RECT.h / 2}
              width={MALL_RECT.w}
              height={MALL_RECT.h}
              rx={14}
              fill={chaosMix > 0.35 ? '#F6E2DD' : '#F2E5CA'}
              stroke={chaosMix > 0.35 ? COLORS.brickRed : COLORS.amber}
              strokeWidth={2.6}
            />
            {/* Glass atrium roof inset + skylight mullions */}
            <rect
              x={-MALL_RECT.w / 2 + 12}
              y={-MALL_RECT.h / 2 + 11}
              width={MALL_RECT.w - 24}
              height={MALL_RECT.h - 22}
              rx={8}
              fill={
                chaosMix > 0.35
                  ? 'rgba(184, 74, 57, 0.08)'
                  : 'rgba(197, 139, 42, 0.14)'
              }
              stroke={
                chaosMix > 0.35
                  ? 'rgba(184, 74, 57, 0.35)'
                  : 'rgba(197, 139, 42, 0.45)'
              }
              strokeWidth={1.2}
            />
            {/* Entrance canopy indicator on east side facing avenue */}
            <rect
              x={MALL_RECT.w / 2 - 7}
              y={-18}
              width={10}
              height={36}
              rx={3}
              fill={chaosMix > 0.35 ? COLORS.brickRed : COLORS.amber}
            />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fontSize={30}
              fontWeight={600}
              fill={chaosMix > 0.35 ? COLORS.brickRed : COLORS.ink}
            >
              商场
            </text>
          </g>

          {/* Offset vectors (clean, restrained) */}
          {showOffsetArrows &&
            arrowAnchors.map((pair, i) => {
              const dist = Math.hypot(
                pair.dispPt.x - pair.truePt.x,
                pair.dispPt.y - pair.truePt.y
              );
              if (dist < 4) return null;
              const isRandom = arrowMode === 'random';
              return (
                <g key={`arr-${i}`} opacity={0.82}>
                  <circle
                    cx={pair.truePt.x}
                    cy={pair.truePt.y}
                    r={4}
                    fill={isRandom ? COLORS.brickRed : COLORS.sage}
                  />
                  <line
                    x1={pair.truePt.x}
                    y1={pair.truePt.y}
                    x2={pair.dispPt.x}
                    y2={pair.dispPt.y}
                    stroke={isRandom ? COLORS.brickRed : COLORS.sage}
                    strokeWidth={2.4}
                    markerEnd={
                      isRandom ? 'url(#nb-arrow-red)' : 'url(#nb-arrow-sage)'
                    }
                  />
                </g>
              );
            })}

          {/* Car navigation chevron */}
          <g
            transform={`translate(${carDisplay.pt.x}, ${carDisplay.pt.y}) rotate(${carDisplay.angleDeg})`}
          >
            <circle
              cx={0}
              cy={0}
              r={16}
              fill={COLORS.paper}
              stroke={chaosMix > 0.3 ? COLORS.brickRed : COLORS.sage}
              strokeWidth={3}
            />
            <polygon
              points="10,0 -7,-6 -4,0 -7,6"
              fill={chaosMix > 0.3 ? COLORS.brickRed : COLORS.sage}
            />
          </g>

          {/* Optional phone GPS dot */}
          {showGpsDot && (
            <g transform={`translate(${gpsDotPos.x}, ${gpsDotPos.y})`}>
              <circle
                cx={0}
                cy={0}
                r={20}
                fill={
                  gpsShiftMix > 0.85
                    ? 'rgba(94, 122, 107, 0.22)'
                    : 'rgba(78, 101, 122, 0.22)'
                }
              />
              <circle
                cx={0}
                cy={0}
                r={9}
                fill={gpsShiftMix > 0.85 ? COLORS.sage : COLORS.slateBlue}
                stroke={COLORS.paper}
                strokeWidth={3}
              />
            </g>
          )}

          {/* Optional Overpass callout with thin leader line */}
          {showOverpassBadge && (
            <g transform={`translate(${viaductTopAnchor.x}, ${viaductTopAnchor.y})`}>
              <line
                x1={10}
                y1={6}
                x2={74}
                y2={-28}
                stroke={chaosMix > 0.35 ? COLORS.brickRed : COLORS.slateBlue}
                strokeWidth={1.8}
              />
              <circle
                cx={10}
                cy={6}
                r={4}
                fill={chaosMix > 0.35 ? COLORS.brickRed : COLORS.slateBlue}
              />
              <g transform="translate(74, -46)">
                <rect
                  x={0}
                  y={-22}
                  width={chaosMix > 0.35 ? 216 : 118}
                  height={42}
                  rx={10}
                  fill={COLORS.paper}
                  stroke={chaosMix > 0.35 ? COLORS.brickRed : COLORS.slateBlue}
                  strokeWidth={2}
                />
                <text
                  x={chaosMix > 0.35 ? 108 : 59}
                  y={8}
                  textAnchor="middle"
                  fontSize={24}
                  fontWeight={600}
                  fill={chaosMix > 0.35 ? COLORS.brickRed : COLORS.slateBlue}
                >
                  {chaosMix > 0.35 ? '高架桥结构打散' : '高架桥'}
                </text>
              </g>
            </g>
          )}

          {/* Optional Mall flip callout */}
          {showMallFlipCallout && chaosMix > 0.35 && (
            <g transform={`translate(${mallPos.x}, ${mallPos.y + 78})`}>
              <rect
                x={-136}
                y={-22}
                width={272}
                height={44}
                rx={10}
                fill={COLORS.paper}
                stroke={COLORS.brickRed}
                strokeWidth={2.2}
              />
              <text
                x={0}
                y={9}
                textAnchor="middle"
                fontSize={24}
                fontWeight={600}
                fill={COLORS.brickRed}
              >
                路左 → 路右 · 位置翻转
              </text>
            </g>
          )}
        </g>

        {children}
      </svg>
    </div>
  );
};
