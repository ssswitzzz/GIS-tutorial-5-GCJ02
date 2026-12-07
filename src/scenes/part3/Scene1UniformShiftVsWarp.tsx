import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import { pointsToSvgPath } from '../../design/borderGeometry';
import {
  CHINA_GRID_BOUNDS,
  SAMPLE_CITIES,
  wgs84ToGcj02,
} from '../../design/gcj02Math';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene1UniformShiftVsWarpProps {
  /** Local Part 3 time in seconds (`frame / fps`), in [0, 55.55]. */
  t: number;
}

// Grid frame in 1920x1080 space (keeps y = 950..1080 clear for subtitles)
const GRID_LEFT = 410;
const GRID_TOP = 192;
const GRID_W = 1020;
const GRID_H = 550;

function lonLatToBaseCanvas(lon: number, lat: number): { x: number; y: number } {
  const u =
    (lon - CHINA_GRID_BOUNDS.lonMin) /
    (CHINA_GRID_BOUNDS.lonMax - CHINA_GRID_BOUNDS.lonMin);
  const v =
    (CHINA_GRID_BOUNDS.latMax - lat) /
    (CHINA_GRID_BOUNDS.latMax - CHINA_GRID_BOUNDS.latMin);
  return {
    x: GRID_LEFT + u * GRID_W,
    y: GRID_TOP + v * GRID_H,
  };
}

// Proportionally magnified displacement of genuine wgs84ToGcj02(lon, lat)
const WARP_LON_SCALE = 12000;
const WARP_LAT_SCALE = 14000;

function lonLatToWarpedCanvas(
  lon: number,
  lat: number,
  warpMix: number
): { x: number; y: number } {
  const base = lonLatToBaseCanvas(lon, lat);
  if (warpMix <= 0.0001) return base;
  const gcj = wgs84ToGcj02(lon, lat);
  return {
    x: base.x + warpMix * gcj.dLon * WARP_LON_SCALE,
    y: base.y - warpMix * gcj.dLat * WARP_LAT_SCALE,
  };
}

const LON_LINES = [73, 79.2, 85.4, 91.6, 97.8, 104, 110.2, 116.4, 122.6, 128.8, 135];
const LAT_LINES = [18, 22.5, 27, 31.5, 36, 40.5, 45, 49.5, 54];

const WARP_SAMPLE_LONS = [79.2, 97.8, 116.4, 128.8] as const;
const WARP_SAMPLE_LATS = [22.5, 36.0, 49.5] as const;

function buildChinaGridPaths(warpMix: number): string[] {
  const paths: string[] = [];
  const latSamples = 540;
  const lonSamples = 960;

  for (const lon of LON_LINES) {
    const pts = [];
    for (let i = 0; i <= latSamples; i++) {
      const lat =
        CHINA_GRID_BOUNDS.latMin +
        ((CHINA_GRID_BOUNDS.latMax - CHINA_GRID_BOUNDS.latMin) * i) / latSamples;
      pts.push(lonLatToWarpedCanvas(lon, lat, warpMix));
    }
    paths.push(pointsToSvgPath(pts));
  }

  for (const lat of LAT_LINES) {
    const pts = [];
    for (let i = 0; i <= lonSamples; i++) {
      const lon =
        CHINA_GRID_BOUNDS.lonMin +
        ((CHINA_GRID_BOUNDS.lonMax - CHINA_GRID_BOUNDS.lonMin) * i) / lonSamples;
      pts.push(lonLatToWarpedCanvas(lon, lat, warpMix));
    }
    paths.push(pointsToSvgPath(pts));
  }

  return paths;
}

const BASE_GRID_PATHS = buildChinaGridPaths(0);

function drawArrowHead(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  size = 12
): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const p1x = x2 - size * Math.cos(angle - 0.42);
  const p1y = y2 - size * Math.sin(angle - 0.42);
  const p2x = x2 - size * Math.cos(angle + 0.42);
  const p2y = y2 - size * Math.sin(angle + 0.42);
  return `${x2.toFixed(1)},${y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
}

// Per-city label offsets to prevent any text overlap on the China wireframe
const CITY_LABEL_OFFSETS: Record<string, { dx: number; dy: number; align: 'left' | 'right' | 'center' }> = {
  北京: { dx: -16, dy: -46, align: 'center' },
  上海: { dx: 24, dy: -16, align: 'left' },
  成都: { dx: -22, dy: -14, align: 'right' },
  广州: { dx: 0, dy: 34, align: 'center' },
  乌鲁木齐: { dx: 0, dy: -42, align: 'center' },
  哈尔滨: { dx: 18, dy: -36, align: 'left' },
};

export const Scene1UniformShiftVsWarp: React.FC<
  Scene1UniformShiftVsWarpProps
> = ({ t }) => {
  const sceneExit = 1 - progress(t, 55.05, 55.53, easeInOutCubic);

  // --- 0.00 - 6.80s: Chapter Opening Title ---
  const titleOpacity = fadeInOut(t, 0.0, 0.5, 5.75, 6.55, easeInOutCubic);
  const titleY = interp(t, 0.0, 0.5, 18, 0, easeOutCubic);
  const titleRuleScale = progress(t, 0.2, 0.9, easeOutCubic);

  // --- 6.80 - 31.00s: Uniform Shift & GPS Crack ---
  const macroGridOpacity = fadeInOut(
    t,
    6.7,
    7.5,
    14.6,
    15.6,
    easeInOutCubic
  );
  const uniformShiftProgress = progress(t, 8.2, 11.0, easeInOutCubic);
  const rigidDx = 96 * uniformShiftProgress;
  const rigidDy = -58 * uniformShiftProgress;

  const uniformBannerOpacity = fadeInOut(
    t,
    7.6,
    8.3,
    14.4,
    15.2,
    easeInOutCubic
  );

  // --- 14.50 - 31.00s: Landmark Building GPS Crack ---
  const crackSceneOpacity = fadeInOut(
    t,
    14.8,
    15.8,
    30.4,
    31.3,
    easeInOutCubic
  );
  const crackShiftSnap = 1 - progress(t, 26.2, 28.4, easeInOutCubic);
  const buildingShiftDx = 240 * crackShiftSnap;
  const buildingShiftDy = -136 * crackShiftSnap;
  const gpsPinOpacity = progress(t, 16.5, 17.5, easeOutCubic);
  const mapPinOpacity = progress(t, 18.4, 19.4, easeOutCubic);
  const subFormulaOpacity = progress(t, 20.6, 21.8, easeOutCubic);
  const verdictOpacity = progress(t, 25.6, 26.6, easeOutCubic);

  // --- 31.10 - 55.55s: Real GCJ-02 Nonlinear City Vectors & Exact-Cue Grid Warp ---
  const warpPhaseOpacity =
    progress(t, 31.1, 32.1, easeOutCubic) * sceneExit;
  const citiesOpacity = fadeInOut(
    t,
    32.2,
    33.3,
    47.4,
    48.35,
    easeInOutCubic
  );
  const cityArrowsP = progress(t, 34.0, 37.2, easeOutCubic);
  // Holds completely square WGS-84 grid across Cue 69 (47.66s) & Cue 70 (50.56s),
  // then morphs nonlinearly right on Cue 71 ("你会发现它变成了这个样子", 52.62s..54.70s)
  const warpMeshMix = progress(t, 52.55, 54.35, easeInOutCubic);
  const warpedGridPaths =
    warpMeshMix > 0.005 ? buildChinaGridPaths(warpMeshMix) : BASE_GRID_PATHS;
  const warpVectorsOpacity =
    0.78 * progress(warpMeshMix, 0.05, 0.35, easeOutCubic);

  const nonlinearHeaderOpacity = fadeInOut(
    t,
    31.4,
    32.2,
    47.0,
    47.7,
    easeInOutCubic
  );
  const uniformGridHeaderOpacity = fadeInOut(
    t,
    47.6,
    48.2,
    52.35,
    52.8,
    easeInOutCubic
  );
  const isPreparingTransform = t >= 50.55;
  const fullWarpHeaderOpacity =
    progress(t, 52.55, 53.15, easeOutCubic) * sceneExit;

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* 0.00 - 6.60s: Chapter Title */}
      {titleOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 92,
              fontWeight: TYPOGRAPHY.defaultWeight,
              letterSpacing: TYPOGRAPHY.letterSpacing,
              color: COLORS.ink,
              lineHeight: 1.15,
            }}
          >
            加密算法该怎么写？
          </div>
          <div
            style={{
              width: 240,
              height: 3,
              backgroundColor: COLORS.sage,
              transform: `scaleX(${titleRuleScale})`,
              transformOrigin: 'center',
            }}
          />
        </div>
      )}

      {/* 6.70 - 15.60s: Minimalist China Wireframe + Rigid Uniform Shift */}
      {macroGridOpacity > 0.01 && (
        <>
          {uniformBannerOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: uniformBannerOpacity,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '10px 28px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: '1.5px solid rgba(31, 36, 33, 0.16)',
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  fontSize: 34,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                <span>方案一：全国统一整体平移</span>
                <MathTex
                  math="(\Delta\lambda,\ \Delta\varphi) = \text{const}"
                  style={{ color: COLORS.amber, fontSize: 30 }}
                />
              </div>
            </div>
          )}

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: macroGridOpacity,
              pointerEvents: 'none',
            }}
          >
            {/* Coordinate bounds labels */}
            <g
              fontSize={24}
              fontWeight={600}
              fill={COLORS.inkMuted}
              fontFamily={TYPOGRAPHY.monoFamily}
            >
              <text x={GRID_LEFT} y={GRID_TOP + GRID_H + 80} textAnchor="middle">
                73°E
              </text>
              <text
                x={GRID_LEFT + GRID_W}
                y={GRID_TOP + GRID_H + 80}
                textAnchor="middle"
              >
                135°E
              </text>
              <text x={GRID_LEFT - 18} y={GRID_TOP + 8} textAnchor="end">
                54°N
              </text>
              <text
                x={GRID_LEFT - 18}
                y={GRID_TOP + GRID_H}
                textAnchor="end"
              >
                18°N
              </text>
            </g>

            {/* True WGS-84 reference wireframe */}
            <g
              fill="none"
              stroke="rgba(78, 101, 122, 0.42)"
              strokeWidth={1.8}
              strokeDasharray="6 6"
            >
              {BASE_GRID_PATHS.map((d, i) => (
                <path key={`base-${i}`} d={d} />
              ))}
            </g>

            {/* Rigidly shifted wireframe */}
            <g
              transform={`translate(${rigidDx}, ${rigidDy})`}
              fill="none"
              stroke={COLORS.amber}
              strokeWidth={2.4}
            >
              {BASE_GRID_PATHS.map((d, i) => (
                <path key={`shift-${i}`} d={d} />
              ))}
            </g>

            {/* Uniform parallel translation vectors */}
            {uniformShiftProgress > 0.08 &&
              [
                { lon: 85.4, lat: 45 },
                { lon: 116.4, lat: 45 },
                { lon: 97.8, lat: 27 },
                { lon: 122.6, lat: 27 },
              ].map((pt, i) => {
                const p0 = lonLatToBaseCanvas(pt.lon, pt.lat);
                const p1 = { x: p0.x + rigidDx, y: p0.y + rigidDy };
                return (
                  <g key={`uvec-${i}`}>
                    <circle cx={p0.x} cy={p0.y} r={5} fill={COLORS.slateBlue} />
                    <line
                      x1={p0.x}
                      y1={p0.y}
                      x2={p1.x}
                      y2={p1.y}
                      stroke={COLORS.brickRed}
                      strokeWidth={3.4}
                    />
                    <polygon
                      points={drawArrowHead(p0.x, p0.y, p1.x, p1.y, 12)}
                      fill={COLORS.brickRed}
                    />
                  </g>
                );
              })}
          </svg>
        </>
      )}

      {/* 14.80 - 31.30s: Landmark Building GPS Crack & Global Exposure */}
      {crackSceneOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: crackSceneOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Top header */}
          <div
            style={{
              position: 'absolute',
              top: 52,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                padding: '10px 28px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.95)',
                border: `1.5px solid ${verdictOpacity > 0.3 ? COLORS.brickRed : 'rgba(31, 36, 33, 0.16)'}`,
                boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                fontSize: 34,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: verdictOpacity > 0.3 ? COLORS.brickRed : COLORS.ink,
              }}
            >
              {verdictOpacity > 0.3
                ? '整体平移：一处破解，全局暴露'
                : '简单整体平移的问题'}
            </div>
          </div>

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <defs>
              <clipPath id="crack-grid-clip">
                <rect x={240} y={165} width={1440} height={700} rx={20} />
              </clipPath>
            </defs>

            <rect
              x={240}
              y={165}
              width={1440}
              height={700}
              rx={20}
              fill="#FAF6EE"
              stroke="rgba(31, 36, 33, 0.16)"
              strokeWidth={2}
            />

            <g clipPath="url(#crack-grid-clip)">
              {/* True WGS-84 wireframe cell */}
              <g stroke="rgba(78, 101, 122, 0.30)" strokeWidth={1.8} strokeDasharray="6 6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <line
                    key={`tv-${i}`}
                    x1={320 + i * 120}
                    y1={165}
                    x2={320 + i * 120}
                    y2={865}
                  />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <line
                    key={`th-${i}`}
                    x1={240}
                    y1={240 + i * 110}
                    x2={1680}
                    y2={240 + i * 110}
                  />
                ))}
              </g>

              {/* Shifted map wireframe layer that snaps back to WGS-84 */}
              <g
                transform={`translate(${buildingShiftDx}, ${buildingShiftDy})`}
                stroke={crackShiftSnap < 0.05 ? COLORS.brickRed : COLORS.amber}
                strokeWidth={2.2}
                opacity={0.75}
              >
                {Array.from({ length: 14 }).map((_, i) => (
                  <line
                    key={`sv-${i}`}
                    x1={200 + i * 120}
                    y1={100}
                    x2={200 + i * 120}
                    y2={960}
                  />
                ))}
                {Array.from({ length: 8 }).map((_, i) => (
                  <line
                    key={`sh-${i}`}
                    x1={100}
                    y1={130 + i * 110}
                    x2={1820}
                    y2={130 + i * 110}
                  />
                ))}
              </g>

              {/* True Landmark Building at (740, 570) */}
              <g opacity={gpsPinOpacity} transform="translate(740, 570)">
                <rect
                  x={-52}
                  y={-40}
                  width={104}
                  height={80}
                  rx={8}
                  fill="#DDE5EC"
                  stroke={COLORS.slateBlue}
                  strokeWidth={3}
                />
                <rect x={-32} y={-22} width={22} height={18} rx={2} fill={COLORS.slateBlue} opacity={0.35} />
                <rect x={10} y={-22} width={22} height={18} rx={2} fill={COLORS.slateBlue} opacity={0.35} />
                <rect x={-12} y={10} width={24} height={30} rx={2} fill={COLORS.slateBlue} opacity={0.45} />
                <circle cx={0} cy={0} r={9} fill={COLORS.slateBlue} stroke={COLORS.paper} strokeWidth={2.5} />
              </g>

              {/* Displayed Map Building (moves back onto true building as crackShiftSnap -> 0) */}
              <g
                opacity={mapPinOpacity}
                transform={`translate(${740 + buildingShiftDx}, ${570 + buildingShiftDy})`}
              >
                <rect
                  x={-52}
                  y={-40}
                  width={104}
                  height={80}
                  rx={8}
                  fill="rgba(197, 139, 42, 0.18)"
                  stroke={COLORS.amber}
                  strokeWidth={3}
                  strokeDasharray={crackShiftSnap > 0.05 ? 'none' : '6 4'}
                />
                <circle cx={0} cy={0} r={9} fill={COLORS.amber} stroke={COLORS.paper} strokeWidth={2.5} />
              </g>

              {/* Subtraction Vector P_GPS -> P_map */}
              {subFormulaOpacity > 0.05 && crackShiftSnap > 0.06 && (
                <g opacity={subFormulaOpacity}>
                  <line
                    x1={740}
                    y1={570}
                    x2={740 + buildingShiftDx}
                    y2={570 + buildingShiftDy}
                    stroke={COLORS.brickRed}
                    strokeWidth={3.8}
                  />
                  <polygon
                    points={drawArrowHead(
                      740,
                      570,
                      740 + buildingShiftDx,
                      570 + buildingShiftDy,
                      13
                    )}
                    fill={COLORS.brickRed}
                  />
                </g>
              )}
            </g>
          </svg>

          {/* GPS & Map Coordinate Badges */}
          {gpsPinOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 740,
                top: 660,
                transform: 'translate(-50%, 0)',
                opacity: gpsPinOpacity,
                padding: '8px 20px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `1.5px solid ${COLORS.slateBlue}`,
                fontSize: 30,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.slateBlue,
                whiteSpace: 'nowrap',
              }}
            >
              GPS 实测真实坐标 <MathTex math="P_{\text{GPS}}" />
            </div>
          )}

          {mapPinOpacity > 0.01 && crackShiftSnap > 0.15 && (
            <div
              style={{
                position: 'absolute',
                left: 740 + buildingShiftDx,
                top: 570 + buildingShiftDy - 88,
                transform: 'translate(-50%, -100%)',
                opacity: mapPinOpacity * crackShiftSnap,
                padding: '8px 20px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `1.5px solid ${COLORS.amber}`,
                fontSize: 30,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
                whiteSpace: 'nowrap',
              }}
            >
              地图显示坐标 <MathTex math="P_{\text{map}}" style={{ color: COLORS.amber }} />
            </div>
          )}

          {/* Subtraction Formula Card */}
          {subFormulaOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 1180,
                top: 590,
                opacity: subFormulaOpacity,
                padding: '18px 28px',
                borderRadius: 16,
                backgroundColor: 'rgba(247, 243, 235, 0.97)',
                border: `2px solid ${COLORS.brickRed}`,
                boxShadow: '0 12px 32px rgba(31, 36, 33, 0.10)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontSize: 36,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                }}
              >
                <MathTex math="\Delta = P_{\text{map}} - P_{\text{GPS}}" />
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                }}
              >
                {verdictOpacity > 0.3
                  ? '全网统一反推还原真实位置'
                  : '仅凭一栋建筑即可反推偏移量'}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 31.10 - 55.55s: Real wgs84ToGcj02 Sampled Cities & Full Wireframe Warp */}
      {warpPhaseOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: warpPhaseOpacity,
            pointerEvents: 'none',
          }}
        >
          {nonlinearHeaderOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: nonlinearHeaderOpacity,
              }}
            >
              <div
                style={{
                  padding: '10px 28px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: '1.5px solid rgba(31, 36, 33, 0.16)',
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  fontSize: 34,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                方案二：非线性空间扭曲 · 各地偏移大小与方向各异
              </div>
            </div>
          )}

          {uniformGridHeaderOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: uniformGridHeaderOpacity,
              }}
            >
              <div
                style={{
                  padding: '10px 28px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: `1.5px solid ${isPreparingTransform ? COLORS.amber : COLORS.slateBlue}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  fontSize: 34,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: isPreparingTransform ? COLORS.amber : COLORS.slateBlue,
                }}
              >
                {isPreparingTransform
                  ? '准备送入火星坐标系变换'
                  : '全国均匀方格网 · 原始 WGS-84'}
              </div>
            </div>
          )}

          {fullWarpHeaderOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: fullWarpHeaderOpacity,
              }}
            >
              <div
                style={{
                  padding: '10px 28px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: `1.5px solid ${COLORS.brickRed}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  fontSize: 34,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                }}
              >
                均匀方格网 → 火星坐标系非线性扭曲
              </div>
            </div>
          )}

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {/* Bounds labels */}
            <g
              fontSize={24}
              fontWeight={600}
              fill={COLORS.inkMuted}
              fontFamily={TYPOGRAPHY.monoFamily}
            >
              <text x={GRID_LEFT} y={GRID_TOP + GRID_H + 80} textAnchor="middle">
                73°E
              </text>
              <text
                x={GRID_LEFT + GRID_W}
                y={GRID_TOP + GRID_H + 80}
                textAnchor="middle"
              >
                135°E
              </text>
              <text x={GRID_LEFT - 18} y={GRID_TOP + 8} textAnchor="end">
                54°N
              </text>
              <text
                x={GRID_LEFT - 18}
                y={GRID_TOP + GRID_H}
                textAnchor="end"
              >
                18°N
              </text>
            </g>

            {/* Unwarped WGS-84 wireframe */}
            <g
              fill="none"
              stroke={
                warpMeshMix > 0.05
                  ? 'rgba(78, 101, 122, 0.34)'
                  : 'rgba(78, 101, 122, 0.52)'
              }
              strokeWidth={1.8}
              strokeDasharray={warpMeshMix > 0.05 ? '6 6' : 'none'}
            >
              {BASE_GRID_PATHS.map((d, i) => (
                <path key={`wgs-${i}`} d={d} />
              ))}
            </g>

            {/* Warped GCJ-02 wireframe */}
            {warpMeshMix > 0.005 && (
              <g fill="none" stroke={COLORS.brickRed} strokeWidth={2.5}>
                {warpedGridPaths.map((d, i) => (
                  <path key={`gcj-${i}`} d={d} />
                ))}
              </g>
            )}

            {/* Subtle 4x3 intersection displacement vectors showing spatially varying GCJ-02 field */}
            {warpVectorsOpacity > 0.01 &&
              WARP_SAMPLE_LATS.map((lat) =>
                WARP_SAMPLE_LONS.map((lon) => {
                  const p0 = lonLatToBaseCanvas(lon, lat);
                  const p1 = lonLatToWarpedCanvas(lon, lat, warpMeshMix);
                  const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
                  return (
                    <g
                      key={`wvec-${lon}-${lat}`}
                      opacity={warpVectorsOpacity}
                    >
                      <circle cx={p0.x} cy={p0.y} r={3.8} fill={COLORS.slateBlue} />
                      <line
                        x1={p0.x}
                        y1={p0.y}
                        x2={p1.x}
                        y2={p1.y}
                        stroke={COLORS.amber}
                        strokeWidth={2.4}
                        strokeLinecap="round"
                      />
                      {segLen > 12 && (
                        <polygon
                          points={drawArrowHead(p0.x, p0.y, p1.x, p1.y, 9)}
                          fill={COLORS.brickRed}
                        />
                      )}
                    </g>
                  );
                })
              )}

            {/* Sampled Chinese cities with true wgs84ToGcj02 offset magnitudes & bearings */}
            {citiesOpacity > 0.01 &&
              SAMPLE_CITIES.map((city) => {
                const pt = lonLatToBaseCanvas(city.wgsLon, city.wgsLat);
                const lenPx =
                  Math.max(24, (city.offsetMeters / 700) * 112) * cityArrowsP;
                const ex = pt.x + lenPx * Math.cos(city.bearingRad);
                const ey = pt.y - lenPx * Math.sin(city.bearingRad);
                return (
                  <g key={city.name} opacity={citiesOpacity}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={7}
                      fill={COLORS.slateBlue}
                      stroke={COLORS.paper}
                      strokeWidth={2}
                    />
                    {cityArrowsP > 0.05 && (
                      <>
                        <line
                          x1={pt.x}
                          y1={pt.y}
                          x2={ex}
                          y2={ey}
                          stroke={COLORS.brickRed}
                          strokeWidth={3.4}
                          strokeLinecap="round"
                        />
                        {cityArrowsP > 0.5 && (
                          <polygon
                            points={drawArrowHead(pt.x, pt.y, ex, ey, 11)}
                            fill={COLORS.brickRed}
                          />
                        )}
                      </>
                    )}
                  </g>
                );
              })}
          </svg>

          {/* Crisp City Offset Labels (>=30px) */}
          {citiesOpacity > 0.01 &&
            SAMPLE_CITIES.map((city) => {
              const pt = lonLatToBaseCanvas(city.wgsLon, city.wgsLat);
              const off = CITY_LABEL_OFFSETS[city.name] ?? {
                dx: 0,
                dy: -36,
                align: 'center',
              };
              const tx =
                off.align === 'center'
                  ? '-50%'
                  : off.align === 'right'
                    ? '-100%'
                    : '0%';
              return (
                <div
                  key={`lbl-${city.name}`}
                  style={{
                    position: 'absolute',
                    left: pt.x + off.dx,
                    top: pt.y + off.dy,
                    transform: `translate(${tx}, -50%)`,
                    opacity: citiesOpacity,
                    padding: '4px 14px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(247, 243, 235, 0.94)',
                    border: '1.5px solid rgba(31, 36, 33, 0.16)',
                    fontSize: 30,
                    fontWeight: TYPOGRAPHY.defaultWeight,
                    color: COLORS.ink,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {city.name}{' '}
                  <span style={{ color: COLORS.brickRed }}>
                    {Math.round(city.offsetMeters)}m
                  </span>
                </div>
              );
            })}

          {/* Scale exaggeration disclosure note (kept cleanly above y=950 subtitle zone) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 876,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                padding: '6px 22px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.92)',
                border: '1px solid rgba(31, 36, 33, 0.14)',
                fontSize: 30,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.inkMuted,
              }}
            >
              基于公开 GCJ-02 算法实算 · 真实偏移 50–700 m（图示位移已同比例放大）
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
