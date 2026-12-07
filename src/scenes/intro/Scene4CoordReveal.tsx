import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  BORDER_LEFT_CLIP_PATH,
  BORDER_PATH,
  BORDER_RIGHT_CLIP_PATH,
  CONTINUOUS_ROAD_POINTS,
  Point,
  gcjApproxWarp,
  getBorderX,
  pointsToSvgPath,
  projectGlobePoint,
  splitRoadAtBorder,
} from '../../design/borderGeometry';
import {
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene4CoordRevealProps {
  t: number;
}

const GLOBE_CX = 960;
const GLOBE_CY = 530;
const GLOBE_R = 245;

// Centered planar grid bounds for WGS-84 <-> GCJ-02 morph
const GRID_LON_MIN = 45;
const GRID_LON_MAX = 165;
const GRID_LON_STEP = 15;
const GRID_LAT_MIN = -48;
const GRID_LAT_MAX = 48;
const GRID_LAT_STEP = 12;

const PLANAR_HALF_W = 600; // 360..1560 (8 cols * 150px)
const PLANAR_HALF_H = 310; // 220..840 (8 rows * 77.5px)

function lonLatToPlanar(lonDeg: number, latDeg: number): Point {
  const u = (lonDeg - 105) / 60; // -1..1
  const v = latDeg / 48; // -1..1
  return {
    x: GLOBE_CX + u * PLANAR_HALF_W,
    y: GLOBE_CY - v * PLANAR_HALF_H,
  };
}

/**
 * Sample visible front-hemisphere segments for a curve on the orthographic globe.
 */
function buildGlobeArcs(
  samples: Array<{ lat: number; lon: number }>,
  rotLonDeg: number,
  tiltLatDeg: number
): string[] {
  const paths: string[] = [];
  let current: Point[] = [];

  for (const s of samples) {
    const p = projectGlobePoint(
      s.lat,
      s.lon,
      rotLonDeg,
      tiltLatDeg,
      GLOBE_CX,
      GLOBE_CY,
      GLOBE_R
    );
    if (p.visible) {
      current.push({ x: p.x, y: p.y });
    } else if (current.length > 1) {
      paths.push(pointsToSvgPath(current));
      current = [];
    } else {
      current = [];
    }
  }
  if (current.length > 1) {
    paths.push(pointsToSvgPath(current));
  }
  return paths;
}

/**
 * Build a blended globe -> planar -> warped grid curve for a given parameter line.
 */
function buildBlendedPatchLine(
  samples: Array<{ lat: number; lon: number }>,
  rotLonDeg: number,
  tiltLatDeg: number,
  unfold: number,
  warpStrength: number
): string {
  const pts: Point[] = samples.map((s) => {
    const sphere = projectGlobePoint(
      s.lat,
      s.lon,
      rotLonDeg,
      tiltLatDeg,
      GLOBE_CX,
      GLOBE_CY,
      GLOBE_R
    );
    const planar = lonLatToPlanar(s.lon, s.lat);
    const bx = sphere.x + (planar.x - sphere.x) * unfold;
    const by = sphere.y + (planar.y - sphere.y) * unfold;
    if (warpStrength <= 0.0001) {
      return { x: bx, y: by };
    }
    return gcjApproxWarp(bx, by, warpStrength);
  });
  return pointsToSvgPath(pts);
}

/**
 * Smooth, diffeomorphic nonlinear warp for the Act 4.4–4.5 border collision,
 * bending the domestic grid & road together point-by-point into GCJ-02.
 */
function gcjBorderWarp(x: number, y: number, strength: number): Point {
  if (strength <= 0.0001) return { x, y };
  const u = (x - 960) / 480;
  const v = (y - 540) / 360;
  const dx =
    strength *
    (-54 +
      36 * Math.sin(u * 1.65 + 0.35) * Math.cos(v * 1.25 - 0.25) -
      22 * Math.cos(u * 1.3 - v * 1.1));
  const dy =
    strength *
    (-46 +
      32 * Math.cos(u * 1.4 - 0.45) * Math.sin(v * 1.55 + 0.2) -
      18 * Math.cos((u + v) * 1.65));
  return { x: x + dx, y: y + dy };
}

/**
 * Build a full-canvas grid (for Act 4.4–4.5 border split) with nonlinear warp.
 */
function buildCanvasGridPaths(
  warpStrength: number
): { verticals: string[]; horizontals: string[] } {
  const verticals: string[] = [];
  const horizontals: string[] = [];

  // Aligned with the 150x77.5 planar grid centered at (960, 530), padded so warped edges stay covered
  for (let x = -240; x <= 2160; x += 150) {
    const pts: Point[] = [];
    for (let y = -240; y <= 1320; y += 30) {
      pts.push(gcjBorderWarp(x, y, warpStrength));
    }
    verticals.push(pointsToSvgPath(pts));
  }

  for (let y = -245; y <= 1320; y += 77.5) {
    const pts: Point[] = [];
    for (let x = -240; x <= 2160; x += 30) {
      pts.push(gcjBorderWarp(x, y, warpStrength));
    }
    horizontals.push(pointsToSvgPath(pts));
  }

  return { verticals, horizontals };
}

const WARP_SAMPLE_NODES: ReadonlyArray<{ lon: number; lat: number }> = [
  { lon: 60, lat: 24 },
  { lon: 90, lat: 36 },
  { lon: 120, lat: 24 },
  { lon: 150, lat: 12 },
  { lon: 75, lat: -12 },
  { lon: 105, lat: -24 },
  { lon: 135, lat: -12 },
];

export const Scene4CoordReveal: React.FC<Scene4CoordRevealProps> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 4.1: "那这是为什么呢？" (53.39s – 55.50s)
  // ---------------------------------------------------------------------------
  const whyOpacity = fadeInOut(t, 53.55, 54.05, 54.80, 55.45, easeInOutCubic);
  const whySlideY = interp(t, 53.55, 54.10, 18, 0, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 4.2 & 4.3: Globe -> WGS-84 Grid -> Negation -> GCJ-02 Warp & Hero (55.45s – 69.00s)
  // ---------------------------------------------------------------------------
  const showGlobeAndMorph = t >= 55.45 && t < 69.05;
  const globeEnter = progress(t, 55.45, 56.30, easeOutCubic);
  const globeScale = interp(t, 55.45, 56.30, 0.93, 1.0, easeOutCubic);
  const rotLonDeg = interp(t, 55.45, 59.00, -130, -105, easeInOutCubic);
  const tiltLatDeg = interp(t, 58.60, 61.30, 22, 0, easeInOutCubic);
  const unfold = progress(t, 59.00, 61.50, easeInOutCubic);
  const warpStrength = progress(t, 63.00, 65.40, easeInOutCubic);

  // Outer sphere shell fades away once the front patch begins unfolding
  const shellOpacity =
    globeEnter * (1 - progress(t, 59.00, 60.25, easeOutCubic));
  // Morph grid fades cleanly as the full-canvas border split takes over (67.60–68.90s)
  const morphGridOpacity =
    globeEnter * (1 - progress(t, 67.60, 68.90, easeInOutCubic));

  // Color transition of grid lines: slateBlue -> brickRed/amber as warpStrength increases
  const wgsLineOpacity = (1 - warpStrength * 0.72) * morphGridOpacity;
  const gcjLineOpacity = warpStrength * morphGridOpacity;

  // WGS-84 top pill + negation (55.80s – 63.00s)
  const wgsBadgeOpacity = fadeInOut(
    t,
    55.75,
    56.35,
    62.35,
    62.95,
    easeInOutCubic
  );
  const strikeProgress = progress(t, 59.75, 60.55, easeOutCubic);
  const negationOpacity = fadeInOut(
    t,
    59.85,
    60.45,
    62.35,
    62.95,
    easeInOutCubic
  );

  // Hero Title: 火星坐标系 / GCJ-02 (63.20s – 68.75s, strictly monotonic exit)
  const heroGroupOpacity = fadeInOut(
    t,
    63.25,
    63.95,
    67.45,
    68.70,
    easeInOutCubic
  );
  const heroTitleY = interp(t, 63.25, 64.05, 22, 0, easeOutCubic);
  const heroRuleScale = progress(t, 63.55, 64.25, easeOutQuart);
  const heroCodeOpacity = fadeInOut(
    t,
    63.75,
    64.40,
    67.45,
    68.70,
    easeInOutCubic
  );
  const heroCodeY = interp(t, 63.75, 64.40, 14, 0, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 4.4 & 4.5: Border Dual-Grid & Nonlinear Warp Road Shearing (67.45s – 79.00s)
  // ---------------------------------------------------------------------------
  const showBorderSplit = t >= 67.45;
  const borderSplitOpacity = progress(t, 67.55, 68.95, easeInOutCubic);

  // Subtle boundary wave traveling along BORDER_PATH (69.00–71.50s) before road reveal
  const waveOpacity = fadeInOut(t, 69.00, 69.50, 71.00, 71.50, easeInOutCubic);
  const waveY = interp(t, 69.00, 71.50, -40, 1120, easeInOutCubic);
  const waveX = getBorderX(waveY);

  // Labels for border split; left label transitions from 原始 WGS-84 -> GCJ-02 as warp begins
  const domesticLabelOpacity = progress(t, 68.40, 69.10, easeOutCubic);
  const foreignLabelOpacity = progress(t, 69.40, 70.10, easeOutCubic);
  const domesticBadgeMorph = progress(t, 73.80, 74.80, easeInOutCubic);

  // Road fades in while BOTH sides are aligned square WGS-84 (71.00–72.40s)
  const roadRevealOpacity = progress(t, 71.00, 72.40, easeOutCubic);
  const gridDimFactor = interp(t, 71.00, 72.40, 1.0, 0.65, easeInOutCubic);

  // Mainland nonlinear GCJ-02 warp bends domestic grid & road together point-by-point (73.80–76.80s)
  const domesticWarp = progress(t, 73.80, 76.80, easeInOutCubic);

  const gapHighlight = progress(t, 76.20, 77.50, easeOutCubic);
  const calloutOpacity = progress(t, 76.50, 77.60, easeOutCubic);

  // Precompute road geometry: foreign stays on WGS-84, domestic warps nonlinearly with grid
  const baseRoadPath = pointsToSvgPath(CONTINUOUS_ROAD_POINTS);
  const warpedRoadPoints = CONTINUOUS_ROAD_POINTS.map(([x, y]) => {
    const p = gcjBorderWarp(x, y, domesticWarp);
    return [p.x, p.y] as const;
  });
  const warpedRoadPath = pointsToSvgPath(warpedRoadPoints);

  const foreignSplit = splitRoadAtBorder(CONTINUOUS_ROAD_POINTS, getBorderX);
  const domesticSplit = splitRoadAtBorder(warpedRoadPoints, getBorderX);
  const domesticStop = domesticSplit.crossPoint;
  const foreignStart = foreignSplit.crossPoint;

  // Build globe & morph geometry only when active
  const renderGlobeAndMorph = () => {
    if (!showGlobeAndMorph || morphGridOpacity <= 0.001) return null;

    const fullMeridians: string[] = [];
    const fullParallels: string[] = [];

    if (shellOpacity > 0.001) {
      for (let lon = -180; lon < 180; lon += 15) {
        const samples: Array<{ lat: number; lon: number }> = [];
        for (let lat = -84; lat <= 84; lat += 4) {
          samples.push({ lat, lon });
        }
        fullMeridians.push(...buildGlobeArcs(samples, rotLonDeg, tiltLatDeg));
      }
      for (let lat = -72; lat <= 72; lat += 12) {
        const samples: Array<{ lat: number; lon: number }> = [];
        for (let lon = -180; lon <= 180; lon += 5) {
          samples.push({ lat, lon });
        }
        fullParallels.push(...buildGlobeArcs(samples, rotLonDeg, tiltLatDeg));
      }
    }

    // Blended central patch lines (unfold 0 -> 1, warp 0 -> 1)
    const patchMeridians: Array<{ lon: number; d: string; refD: string }> = [];
    for (let lon = GRID_LON_MIN; lon <= GRID_LON_MAX; lon += GRID_LON_STEP) {
      const samples: Array<{ lat: number; lon: number }> = [];
      for (let lat = GRID_LAT_MIN; lat <= GRID_LAT_MAX; lat += 3) {
        samples.push({ lat, lon });
      }
      patchMeridians.push({
        lon,
        d: buildBlendedPatchLine(
          samples,
          rotLonDeg,
          tiltLatDeg,
          unfold,
          warpStrength
        ),
        refD:
          warpStrength > 0.001
            ? buildBlendedPatchLine(samples, rotLonDeg, tiltLatDeg, unfold, 0)
            : '',
      });
    }

    const patchParallels: Array<{ lat: number; d: string; refD: string }> = [];
    for (let lat = GRID_LAT_MIN; lat <= GRID_LAT_MAX; lat += GRID_LAT_STEP) {
      const samples: Array<{ lat: number; lon: number }> = [];
      for (let lon = GRID_LON_MIN; lon <= GRID_LON_MAX; lon += 3) {
        samples.push({ lat, lon });
      }
      patchParallels.push({
        lat,
        d: buildBlendedPatchLine(
          samples,
          rotLonDeg,
          tiltLatDeg,
          unfold,
          warpStrength
        ),
        refD:
          warpStrength > 0.001
            ? buildBlendedPatchLine(samples, rotLonDeg, tiltLatDeg, unfold, 0)
            : '',
      });
    }

    // North/South pole axis endpoints for globe shell
    const northPole = projectGlobePoint(
      90,
      0,
      rotLonDeg,
      tiltLatDeg,
      GLOBE_CX,
      GLOBE_CY,
      GLOBE_R + 28
    );
    const southPole = projectGlobePoint(
      -90,
      0,
      rotLonDeg,
      tiltLatDeg,
      GLOBE_CX,
      GLOBE_CY,
      GLOBE_R + 28
    );

    const degreeTicksOpacity =
      progress(t, 60.50, 61.50, easeOutCubic) *
      (1 - progress(t, 62.60, 63.30, easeOutCubic));

    return (
      <g>
        {/* Outer globe sphere shell */}
        {shellOpacity > 0.001 && (
          <g
            opacity={shellOpacity}
            transform={`translate(${GLOBE_CX}, ${GLOBE_CY}) scale(${globeScale}) translate(${-GLOBE_CX}, ${-GLOBE_CY})`}
          >
            <circle
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              r={GLOBE_R}
              fill="rgba(78, 101, 122, 0.05)"
              stroke={COLORS.slateBlue}
              strokeWidth={2.5}
            />
            <circle
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              r={GLOBE_R + 12}
              fill="none"
              stroke={COLORS.slateBlue}
              strokeWidth={1}
              strokeDasharray="4 8"
              opacity={0.45}
            />
            <line
              x1={northPole.x}
              y1={northPole.y}
              x2={southPole.x}
              y2={southPole.y}
              stroke={COLORS.slateBlue}
              strokeWidth={1.4}
              strokeDasharray="6 6"
              opacity={0.45}
            />
            {fullMeridians.map((d, idx) => (
              <path
                key={`fm-${idx}`}
                d={d}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.25}
                opacity={0.38}
              />
            ))}
            {fullParallels.map((d, idx) => (
              <path
                key={`fp-${idx}`}
                d={d}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.25}
                opacity={0.38}
              />
            ))}
          </g>
        )}

        {/* Faint WGS-84 orthogonal reference grid during GCJ-02 warp */}
        {warpStrength > 0.01 && (
          <g opacity={0.22 * morphGridOpacity}>
            {patchMeridians.map((m) => (
              <path
                key={`ref-m-${m.lon}`}
                d={m.refD}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.4}
                strokeDasharray="6 6"
              />
            ))}
            {patchParallels.map((p) => (
              <path
                key={`ref-p-${p.lat}`}
                d={p.refD}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.4}
                strokeDasharray="6 6"
              />
            ))}
          </g>
        )}

        {/* Active morphing grid (sphere patch -> planar WGS-84 -> warped GCJ-02) */}
        <g
          transform={`translate(${GLOBE_CX}, ${GLOBE_CY}) scale(${globeScale}) translate(${-GLOBE_CX}, ${-GLOBE_CY})`}
        >
          {wgsLineOpacity > 0.001 && (
            <g opacity={wgsLineOpacity}>
              {patchMeridians.map((m) => (
                <path
                  key={`pm-wgs-${m.lon}`}
                  d={m.d}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={m.lon === 105 ? 2.8 : 1.75}
                  opacity={m.lon === 105 ? 0.92 : 0.65}
                />
              ))}
              {patchParallels.map((p) => (
                <path
                  key={`pp-wgs-${p.lat}`}
                  d={p.d}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={p.lat === 0 ? 2.8 : 1.75}
                  opacity={p.lat === 0 ? 0.92 : 0.65}
                />
              ))}
            </g>
          )}

          {gcjLineOpacity > 0.001 && (
            <g opacity={gcjLineOpacity}>
              {patchMeridians.map((m) => (
                <path
                  key={`pm-gcj-${m.lon}`}
                  d={m.d}
                  fill="none"
                  stroke={m.lon === 105 ? COLORS.brickRed : COLORS.amber}
                  strokeWidth={m.lon === 105 ? 2.8 : 1.9}
                  opacity={m.lon === 105 ? 0.9 : 0.72}
                />
              ))}
              {patchParallels.map((p) => (
                <path
                  key={`pp-gcj-${p.lat}`}
                  d={p.d}
                  fill="none"
                  stroke={p.lat === 0 ? COLORS.brickRed : COLORS.amber}
                  strokeWidth={p.lat === 0 ? 2.8 : 1.9}
                  opacity={p.lat === 0 ? 0.9 : 0.72}
                />
              ))}
            </g>
          )}
        </g>

        {/* Subtle displacement vectors at sample intersections during warp */}
        {warpStrength > 0.08 && (
          <g opacity={morphGridOpacity * Math.min(1, warpStrength * 1.3)}>
            {WARP_SAMPLE_NODES.map((node, i) => {
              const p0 = lonLatToPlanar(node.lon, node.lat);
              const p1 = gcjApproxWarp(p0.x, p0.y, warpStrength);
              return (
                <g key={`wnode-${i}`}>
                  <circle
                    cx={p0.x}
                    cy={p0.y}
                    r={4.5}
                    fill={COLORS.paper}
                    stroke={COLORS.slateBlue}
                    strokeWidth={2}
                  />
                  <line
                    x1={p0.x}
                    y1={p0.y}
                    x2={p1.x}
                    y2={p1.y}
                    stroke={COLORS.brickRed}
                    strokeWidth={2}
                  />
                  <circle cx={p1.x} cy={p1.y} r={5} fill={COLORS.brickRed} />
                </g>
              );
            })}
          </g>
        )}

        {/* Degree markers along unfolded WGS-84 grid */}
        {degreeTicksOpacity > 0.01 && (
          <g
            opacity={degreeTicksOpacity}
            style={{
              fontFamily: TYPOGRAPHY.monoFamily,
              fontSize: 22,
              fontWeight: 600,
              fill: COLORS.slateBlue,
            }}
          >
            {[
              { lon: 45, label: '45°E' },
              { lon: 75, label: '75°E' },
              { lon: 105, label: '105°E' },
              { lon: 135, label: '135°E' },
              { lon: 165, label: '165°E' },
            ].map((tick) => {
              const pt = lonLatToPlanar(tick.lon, GRID_LAT_MIN);
              return (
                <text
                  key={tick.label}
                  x={pt.x}
                  y={pt.y + 34}
                  textAnchor="middle"
                >
                  {tick.label}
                </text>
              );
            })}
            {[
              { lat: 48, label: '48°N' },
              { lat: 24, label: '24°N' },
              { lat: 0, label: '0°' },
              { lat: -24, label: '24°S' },
              { lat: -48, label: '48°S' },
            ].map((tick) => {
              const pt = lonLatToPlanar(GRID_LON_MIN, tick.lat);
              return (
                <text
                  key={tick.label}
                  x={pt.x - 16}
                  y={pt.y + 7}
                  textAnchor="end"
                >
                  {tick.label}
                </text>
              );
            })}
          </g>
        )}
      </g>
    );
  };

  // Build border split dual-grid + cross-border road when active
  const renderBorderSplit = () => {
    if (!showBorderSplit || borderSplitOpacity <= 0.001) return null;

    // Domestic grid starts square WGS-84 (0.0) and warps nonlinearly into GCJ-02 (1.0) over 73.80–76.80s
    const domesticGrid = buildCanvasGridPaths(domesticWarp);
    // Foreign grid remains aligned square WGS-84 throughout
    const foreignGrid = buildCanvasGridPaths(0);

    // Midpoint of collision gap for callout leader line
    const gapMidX = (domesticStop.x + foreignStart.x) * 0.5;
    const gapMidY = (domesticStop.y + foreignStart.y) * 0.5;
    const calloutBoxX = 1110;
    const calloutBoxY = 652;

    return (
      <g opacity={borderSplitOpacity}>
        <defs>
          <clipPath id="scene4-left-clip">
            <path d={BORDER_LEFT_CLIP_PATH} />
          </clipPath>
          <clipPath id="scene4-right-clip">
            <path d={BORDER_RIGHT_CLIP_PATH} />
          </clipPath>
        </defs>

        {/* Domestic region: starts cool WGS-84, nonlinearly warps into warm amber GCJ-02 */}
        <g clipPath="url(#scene4-left-clip)">
          <rect
            x={-100}
            y={-50}
            width={2120}
            height={1180}
            fill={`rgba(78, 101, 122, ${(0.04 * (1 - domesticWarp)).toFixed(4)})`}
          />
          <rect
            x={-100}
            y={-50}
            width={2120}
            height={1180}
            fill={`rgba(197, 139, 42, ${(0.045 * domesticWarp).toFixed(4)})`}
          />
          {domesticWarp < 0.999 && (
            <g opacity={0.78 * gridDimFactor * (1 - domesticWarp)}>
              {domesticGrid.verticals.map((d, i) => (
                <path
                  key={`dg-wgs-v-${i}`}
                  d={d}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={1.85}
                />
              ))}
              {domesticGrid.horizontals.map((d, i) => (
                <path
                  key={`dg-wgs-h-${i}`}
                  d={d}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={1.85}
                />
              ))}
            </g>
          )}
          {domesticWarp > 0.001 && (
            <g opacity={0.78 * gridDimFactor * domesticWarp}>
              {domesticGrid.verticals.map((d, i) => (
                <path
                  key={`dg-gcj-v-${i}`}
                  d={d}
                  fill="none"
                  stroke={COLORS.amber}
                  strokeWidth={1.85}
                />
              ))}
              {domesticGrid.horizontals.map((d, i) => (
                <path
                  key={`dg-gcj-h-${i}`}
                  d={d}
                  fill="none"
                  stroke={COLORS.amber}
                  strokeWidth={1.85}
                />
              ))}
            </g>
          )}
        </g>

        {/* Foreign region: stationary square WGS-84 */}
        <g clipPath="url(#scene4-right-clip)">
          <rect
            x={-100}
            y={-50}
            width={2120}
            height={1180}
            fill="rgba(78, 101, 122, 0.04)"
          />
          <g opacity={0.78 * gridDimFactor}>
            {foreignGrid.verticals.map((d, i) => (
              <path
                key={`fg-v-${i}`}
                d={d}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.85}
              />
            ))}
            {foreignGrid.horizontals.map((d, i) => (
              <path
                key={`fg-h-${i}`}
                d={d}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={1.85}
              />
            ))}
          </g>
        </g>

        {/* Winding border line */}
        <path
          d={BORDER_PATH}
          fill="none"
          stroke={COLORS.paper}
          strokeWidth={10}
          opacity={0.75}
        />
        <path
          d={BORDER_PATH}
          fill="none"
          stroke={COLORS.ink}
          strokeWidth={3.5}
          strokeDasharray="16 10"
        />

        {/* Subtle domain boundary sweep wave before road reveal */}
        {waveOpacity > 0.001 && (
          <g opacity={waveOpacity}>
            <circle
              cx={waveX}
              cy={waveY}
              r={54}
              fill="rgba(184, 74, 57, 0.10)"
              stroke={COLORS.brickRed}
              strokeWidth={2}
              strokeDasharray="6 6"
            />
            <circle
              cx={waveX}
              cy={waveY}
              r={18}
              fill="rgba(247, 243, 235, 0.9)"
              stroke={COLORS.ink}
              strokeWidth={2.5}
            />
            <circle cx={waveX} cy={waveY} r={6} fill={COLORS.brickRed} />
          </g>
        )}

        {/* 4.5: Cross-border highway & shear collision caused directly by GCJ-02 warp */}
        {roadRevealOpacity > 0.001 && (
          <g opacity={roadRevealOpacity}>
            {/* Ghost WGS-84 reference corridor emerging as domestic half warps away */}
            {domesticWarp > 0.01 && (
              <path
                d={baseRoadPath}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={4}
                strokeDasharray="10 10"
                opacity={0.42 * domesticWarp}
              />
            )}

            {/* Domestic (境内) road half warped nonlinearly along with the domestic grid */}
            <g clipPath="url(#scene4-left-clip)">
              <path
                d={warpedRoadPath}
                fill="none"
                stroke={COLORS.paper}
                strokeWidth={22}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {domesticWarp < 0.999 && (
                <path
                  d={warpedRoadPath}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={13}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={1 - domesticWarp}
                />
              )}
              {domesticWarp > 0.001 && (
                <path
                  d={warpedRoadPath}
                  fill="none"
                  stroke={COLORS.amber}
                  strokeWidth={13}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={domesticWarp}
                />
              )}
              <path
                d={warpedRoadPath}
                fill="none"
                stroke={COLORS.paper}
                strokeWidth={2.4}
                strokeDasharray="14 12"
                opacity={0.85}
              />
            </g>

            {/* Foreign (境外) road half anchored on WGS-84 */}
            <g clipPath="url(#scene4-right-clip)">
              <path
                d={baseRoadPath}
                fill="none"
                stroke={COLORS.paper}
                strokeWidth={22}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={baseRoadPath}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={13}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={baseRoadPath}
                fill="none"
                stroke={COLORS.paper}
                strokeWidth={2.4}
                strokeDasharray="14 12"
                opacity={0.85}
              />
            </g>

            {/* Collision gap highlight at BORDER_PATH */}
            {gapHighlight > 0.01 && (
              <g opacity={gapHighlight}>
                {/* Shear offset indicator line between domestic stop & foreign start */}
                <line
                  x1={domesticStop.x}
                  y1={domesticStop.y}
                  x2={foreignStart.x}
                  y2={foreignStart.y}
                  stroke={COLORS.brickRed}
                  strokeWidth={4}
                  strokeDasharray="7 5"
                />
                {/* Domestic road abrupt termination node */}
                <circle
                  cx={domesticStop.x}
                  cy={domesticStop.y}
                  r={18}
                  fill="rgba(184, 74, 57, 0.14)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.5}
                />
                <circle
                  cx={domesticStop.x}
                  cy={domesticStop.y}
                  r={8}
                  fill={COLORS.brickRed}
                />
                {/* Foreign road unaligned start node */}
                <circle
                  cx={foreignStart.x}
                  cy={foreignStart.y}
                  r={18}
                  fill="rgba(184, 74, 57, 0.14)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.5}
                />
                <circle
                  cx={foreignStart.x}
                  cy={foreignStart.y}
                  r={8}
                  fill={COLORS.paper}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.5}
                />
              </g>
            )}

            {/* Leader line from gap midpoint to callout */}
            {calloutOpacity > 0.01 && (
              <g opacity={calloutOpacity}>
                <polyline
                  points={`${gapMidX + 10},${gapMidY + 14} ${calloutBoxX - 36},${calloutBoxY} ${calloutBoxX},${calloutBoxY}`}
                  fill="none"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.6}
                />
                <circle
                  cx={gapMidX + 10}
                  cy={gapMidY + 14}
                  r={4.5}
                  fill={COLORS.brickRed}
                />
              </g>
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        color: COLORS.ink,
      }}
    >
      {/* Master SVG stage */}
      <svg
        width={DESIGN_WIDTH}
        height={DESIGN_HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        {renderGlobeAndMorph()}
        {renderBorderSplit()}
      </svg>

      {/* 4.1 Centered editorial question: 为什么？ */}
      {whyOpacity > 0.001 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            bottom: 130, // Keep centered slightly above subtitle zone
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: whyOpacity,
            transform: `translateY(${whySlideY}px)`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 96,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
              letterSpacing: 0,
              lineHeight: 1.15,
            }}
          >
            为什么？
          </div>
        </div>
      )}

      {/* 4.2 Top WGS-84 badge & "并非直接采用" negation pill */}
      {wgsBadgeOpacity > 0.001 && (
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: wgsBadgeOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 32px',
              backgroundColor: 'rgba(247, 243, 235, 0.92)',
              border: `2px solid ${COLORS.slateBlue}`,
              borderRadius: 999,
              fontSize: 38,
              color: COLORS.slateBlue,
              lineHeight: 1.2,
            }}
          >
            <span>国际通用 GPS 坐标 · WGS-84</span>
            {strikeProgress > 0.001 && (
              <div
                style={{
                  position: 'absolute',
                  left: 24,
                  right: 24,
                  top: '50%',
                  height: 4,
                  marginTop: -2,
                  backgroundColor: COLORS.brickRed,
                  transform: `scaleX(${strikeProgress})`,
                  transformOrigin: 'left center',
                  borderRadius: 2,
                }}
              />
            )}
          </div>

          {negationOpacity > 0.001 && (
            <div
              style={{
                opacity: negationOpacity,
                padding: '6px 24px',
                backgroundColor: 'rgba(184, 74, 57, 0.10)',
                border: `1.5px solid ${COLORS.brickRed}`,
                borderRadius: 999,
                fontSize: 32,
                color: COLORS.brickRed,
                lineHeight: 1.2,
              }}
            >
              并非直接采用
            </div>
          )}
        </div>
      )}

      {/* 4.3 Centerpiece Hero Title: 火星坐标系 / GCJ-02 */}
      {heroGroupOpacity > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 80,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: heroGroupOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              padding: '48px 88px',
              background:
                'radial-gradient(ellipse at center, rgba(247, 243, 235, 0.94) 0%, rgba(247, 243, 235, 0.80) 58%, rgba(247, 243, 235, 0) 100%)',
            }}
          >
            <div
              style={{
                fontSize: 124,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
                letterSpacing: 0,
                lineHeight: 1.12,
                transform: `translateY(${heroTitleY}px)`,
              }}
            >
              火星坐标系
            </div>
            <div
              style={{
                width: 280,
                height: 3,
                backgroundColor: COLORS.sage,
                transform: `scaleX(${heroRuleScale})`,
                transformOrigin: 'center',
              }}
            />
            <div
              style={{
                fontSize: 56,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.brickRed,
                letterSpacing: 0,
                lineHeight: 1.2,
                opacity: heroCodeOpacity,
                transform: `translateY(${heroCodeY}px)`,
              }}
            >
              GCJ-02
            </div>
          </div>
        </div>
      )}

      {/* 4.4 Dual-region labels: mainland starts as 原始 WGS-84 then morphs into GCJ-02 */}
      {showBorderSplit && domesticLabelOpacity > 0.001 && (
        <>
          {domesticBadgeMorph < 0.999 && (
            <div
              style={{
                position: 'absolute',
                top: 68,
                left: 84,
                opacity:
                  domesticLabelOpacity *
                  borderSplitOpacity *
                  (1 - domesticBadgeMorph),
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 28px',
                backgroundColor: 'rgba(247, 243, 235, 0.94)',
                border: `2px solid ${COLORS.slateBlue}`,
                borderRadius: 12,
                fontSize: 36,
                color: COLORS.slateBlue,
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: COLORS.slateBlue,
                  display: 'inline-block',
                }}
              />
              <span>中国大陆境内 · 原始 WGS-84</span>
            </div>
          )}
          {domesticBadgeMorph > 0.001 && (
            <div
              style={{
                position: 'absolute',
                top: 68,
                left: 84,
                opacity:
                  domesticLabelOpacity *
                  borderSplitOpacity *
                  domesticBadgeMorph,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 28px',
                backgroundColor: 'rgba(247, 243, 235, 0.94)',
                border: `2px solid ${COLORS.amber}`,
                borderRadius: 12,
                fontSize: 36,
                color: COLORS.ink,
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: COLORS.amber,
                  display: 'inline-block',
                }}
              />
              <span>中国大陆境内 · GCJ-02</span>
            </div>
          )}
        </>
      )}

      {showBorderSplit && foreignLabelOpacity > 0.001 && (
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 84,
            opacity: foreignLabelOpacity * borderSplitOpacity,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 28px',
            backgroundColor: 'rgba(247, 243, 235, 0.94)',
            border: `2px solid ${COLORS.slateBlue}`,
            borderRadius: 12,
            fontSize: 36,
            color: COLORS.slateBlue,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: COLORS.slateBlue,
              display: 'inline-block',
            }}
          />
          <span>中国大陆以外 · WGS-84</span>
        </div>
      )}

      {/* 4.5 Collision callout */}
      {showBorderSplit && calloutOpacity > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 1110,
            top: 616,
            opacity: calloutOpacity,
            padding: '14px 28px',
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.brickRed}`,
            borderRadius: 14,
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
            fontSize: 36,
            color: COLORS.brickRed,
            lineHeight: 1.25,
            pointerEvents: 'none',
          }}
        >
          两套系统交汇 · 路网错位
        </div>
      )}
    </AbsoluteFill>
  );
};
