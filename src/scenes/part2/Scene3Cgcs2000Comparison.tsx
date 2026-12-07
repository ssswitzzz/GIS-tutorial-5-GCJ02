import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import { Point, pointsToSvgPath } from '../../design/borderGeometry';
import {
  CGCS2000_PARAMS,
  buildEllipsoidWireframe,
  projectAxis3D,
  projectEllipsoidPoint,
} from '../../design/geodesyGeometry';
import {
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene3Cgcs2000ComparisonProps {
  /** Local Part 2 timeline time in seconds (`frame / fps`), in [39.10, 61.70]. */
  t: number;
}

const LEFT_CX = 490;
const RIGHT_CX = 1430;
const INQUIRY_Y = 440;
const HEADER_Y = 98;

const ELL_CX = 490;
const ELL_CY = 462;
const ELL_RX = 228;
const ELL_RY = 190;

const ABSENT_ITEMS: ReadonlyArray<{ label: string; delay: number }> = [
  { label: '无参考椭球体', delay: 58.95 },
  { label: '无空间原点', delay: 59.45 },
  { label: '无坐标轴', delay: 59.95 },
];

function buildSineWaveformPath(
  x0: number,
  y0: number,
  width: number,
  amp: number,
  phase: number
): string {
  const pts: Point[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + u * width;
    const y =
      y0 +
      amp *
        (0.65 * Math.sin(u * Math.PI * 4 + phase) +
          0.35 * Math.cos(u * Math.PI * 7 - phase * 0.7));
    pts.push({ x, y });
  }
  return pointsToSvgPath(pts);
}

export const Scene3Cgcs2000Comparison: React.FC<
  Scene3Cgcs2000ComparisonProps
> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 1. Entry & Stage 1 -> Stage 2 Inquiry -> Break-Link (39.10s – 47.85s)
  // ---------------------------------------------------------------------------
  const sceneEnter = progress(t, 39.10, 39.60, easeOutCubic);
  const leftNodeEnter = progress(t, 39.25, 40.00, easeOutCubic);
  const rightNodeEnter = progress(t, 39.55, 40.30, easeOutCubic);

  // Dashed inquiry link + '?' badge
  const linkDraw = progress(t, 40.15, 41.25, easeInOutCubic);
  const questionOpacity = fadeInOut(
    t,
    40.40,
    41.00,
    45.20,
    45.55,
    easeInOutCubic
  );

  // Decisive break-link snap (45.35s – 46.15s)
  const snapP = progress(t, 45.35, 45.95, easeOutCubic);
  const linkOpacity = 1 - progress(t, 46.45, 47.10, easeOutCubic);
  const verdictOpacity = fadeInOut(
    t,
    45.45,
    45.95,
    47.00,
    47.65,
    easeInOutCubic
  );
  const verdictScale = interp(t, 45.45, 45.95, 0.88, 1.0, easeOutQuart);

  // Split transition to dual-column headers & divider (46.45s – 47.85s)
  const splitP = progress(t, 46.45, 47.85, easeInOutCubic);
  const headerCenterY = interp(t, 46.45, 47.85, INQUIRY_Y, HEADER_Y, easeInOutCubic);
  const dividerDraw = progress(t, 46.90, 48.00, easeInOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Left Panel: CGCS2000 Geodetic System (47.50s – 61.00s)
  // ---------------------------------------------------------------------------
  const rotLonDeg = interp(t, 47.50, 60.80, -32, -22, easeInOutCubic);
  const tiltLatDeg = 20;

  const ellipsoidReveal = progress(t, 47.65, 49.30, easeOutCubic);
  const paramsReveal = progress(t, 49.40, 50.65, easeOutCubic);

  const originReveal = progress(t, 50.90, 51.65, easeOutCubic);
  const axesReveal = progress(t, 51.35, 52.75, easeOutCubic);

  const pointPReveal = progress(t, 54.60, 56.10, easeOutCubic);
  const pointLabelReveal = progress(t, 55.30, 56.45, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 3. Right Panel: GCJ-02 Plugin & Absent Geodetic Features (47.50s – 61.00s)
  // ---------------------------------------------------------------------------
  const pluginReveal = progress(t, 47.90, 49.40, easeOutCubic);
  const wavePhase = interp(t, 47.90, 61.00, 0, Math.PI * 3.5);

  const wireframe = buildEllipsoidWireframe(
    ELL_CX,
    ELL_CY,
    ELL_RX,
    ELL_RY,
    rotLonDeg,
    tiltLatDeg
  );

  // Geocentric 3D axes endpoints
  const axisXEnd = projectAxis3D(1, 0, 0, rotLonDeg, tiltLatDeg, ELL_CX, ELL_CY, 305);
  const axisYEnd = projectAxis3D(0, 1, 0, rotLonDeg, tiltLatDeg, ELL_CX, ELL_CY, 295);
  const axisZEnd = projectAxis3D(0, 0, 1, rotLonDeg, tiltLatDeg, ELL_CX, ELL_CY, 255);

  // Surface target point P(B, L, H) at (lat=34 deg N, lon=54 deg E)
  const pLat = 34;
  const pLon = 54;
  const pSurf = projectEllipsoidPoint(
    pLat,
    pLon,
    rotLonDeg,
    tiltLatDeg,
    ELL_CX,
    ELL_CY,
    ELL_RX,
    ELL_RY
  );
  // Slight height offset H along outward radial vector
  const pNormalDx = pSurf.x - ELL_CX;
  const pNormalDy = pSurf.y - ELL_CY;
  const pNormalLen = Math.hypot(pNormalDx, pNormalDy) || 1;
  const pElevated = {
    x: pSurf.x + (pNormalDx / pNormalLen) * 32,
    y: pSurf.y + (pNormalDy / pNormalLen) * 32,
  };

  // Highlighted meridian (lon=54) & parallel (lat=34) passing through P
  const pMeridianSamples: Point[] = [];
  for (let lat = -84; lat <= 84; lat += 4) {
    const pt = projectEllipsoidPoint(
      lat,
      pLon,
      rotLonDeg,
      tiltLatDeg,
      ELL_CX,
      ELL_CY,
      ELL_RX,
      ELL_RY
    );
    if (pt.visible) pMeridianSamples.push({ x: pt.x, y: pt.y });
  }
  const pParallelSamples: Point[] = [];
  for (let lon = -90; lon <= 150; lon += 4) {
    const pt = projectEllipsoidPoint(
      pLat,
      lon,
      rotLonDeg,
      tiltLatDeg,
      ELL_CX,
      ELL_CY,
      ELL_RX,
      ELL_RY
    );
    if (pt.visible) pParallelSamples.push({ x: pt.x, y: pt.y });
  }

  // Inquiry dashed link endpoints (between LEFT_CX + 235 and RIGHT_CX - 235)
  const linkLeftStart = LEFT_CX + 240;
  const linkRightEnd = RIGHT_CX - 240;
  const linkMid = (linkLeftStart + linkRightEnd) / 2;
  const halfSpan = (linkRightEnd - linkLeftStart) / 2;
  const snapGap = 42 * snapP;

  const leftHalfX2 = linkLeftStart + halfSpan * linkDraw - snapGap;
  const rightHalfX1 = linkRightEnd - halfSpan * linkDraw + snapGap;

  const wavePath = buildSineWaveformPath(1225, 316, 410, 20, wavePhase);

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        color: COLORS.ink,
        opacity: sceneEnter,
      }}
    >
      {/* Master SVG Canvas */}
      <svg
        width={DESIGN_WIDTH}
        height={DESIGN_HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Stage 1 & 2: Dashed Inquiry Link & Snap-Break */}
        {linkDraw > 0.01 && linkOpacity > 0.005 && (
          <g opacity={linkOpacity}>
            <line
              x1={linkLeftStart}
              y1={INQUIRY_Y}
              x2={Math.max(linkLeftStart, leftHalfX2)}
              y2={INQUIRY_Y}
              stroke={snapP > 0.05 ? COLORS.brickRed : COLORS.slateBlue}
              strokeWidth={3.5}
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            <line
              x1={Math.min(linkRightEnd, rightHalfX1)}
              y1={INQUIRY_Y}
              x2={linkRightEnd}
              y2={INQUIRY_Y}
              stroke={snapP > 0.05 ? COLORS.brickRed : COLORS.amber}
              strokeWidth={3.5}
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            {snapP > 0.1 && (
              <g opacity={snapP}>
                <line
                  x1={linkMid - snapGap - 6}
                  y1={INQUIRY_Y - 14}
                  x2={linkMid - snapGap + 4}
                  y2={INQUIRY_Y + 14}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <line
                  x1={linkMid + snapGap - 4}
                  y1={INQUIRY_Y - 14}
                  x2={linkMid + snapGap + 6}
                  y2={INQUIRY_Y + 14}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        )}

        {/* Vertical Editorial Divider Hairline at x = 960 */}
        {dividerDraw > 0.01 && (
          <line
            x1={960}
            y1={64}
            x2={960}
            y2={64 + 820 * dividerDraw}
            stroke={COLORS.hairline}
            strokeWidth={2}
          />
        )}

        {/* Left Panel: CGCS2000 3D Ellipsoid, Origin O, Axes X/Y/Z, Point P */}
        {ellipsoidReveal > 0.005 && (
          <g opacity={ellipsoidReveal}>
            {/* Translucent ellipsoid volume */}
            <path
              d={wireframe.outlinePath}
              fill="rgba(78, 101, 122, 0.06)"
              stroke="none"
            />

            {/* Back-hemisphere wireframe */}
            <g
              fill="none"
              stroke={COLORS.slateBlue}
              strokeWidth={1.3}
              strokeDasharray="5 6"
              opacity={0.24}
            >
              {wireframe.backMeridians.map((d, i) => (
                <path key={`bm-${i}`} d={d} />
              ))}
              {wireframe.backParallels.map((d, i) => (
                <path key={`bp-${i}`} d={d} />
              ))}
            </g>

            {/* Front-hemisphere wireframe */}
            <g fill="none" stroke={COLORS.slateBlue} strokeWidth={1.65} opacity={0.62}>
              {wireframe.frontMeridians.map((d, i) => (
                <path key={`fm-${i}`} d={d} />
              ))}
              {wireframe.frontParallels.map((d, i) => (
                <path key={`fp-${i}`} d={d} />
              ))}
            </g>

            {/* Equator & Prime Meridian emphasized */}
            <g fill="none" stroke={COLORS.slateBlue} strokeWidth={2.5} opacity={0.85}>
              {wireframe.equatorFront.map((d, i) => (
                <path key={`eq-${i}`} d={d} />
              ))}
              {wireframe.primeMeridianFront.map((d, i) => (
                <path key={`pm-${i}`} d={d} />
              ))}
            </g>

            {/* Outer limb ellipse */}
            <path
              d={wireframe.outlinePath}
              fill="none"
              stroke={COLORS.slateBlue}
              strokeWidth={2.8}
            />

            {/* Highlighted meridian & parallel for target point P */}
            {pointPReveal > 0.01 && (
              <g opacity={pointPReveal}>
                {pMeridianSamples.length > 1 && (
                  <path
                    d={pointsToSvgPath(pMeridianSamples)}
                    fill="none"
                    stroke={COLORS.amber}
                    strokeWidth={2.6}
                    opacity={0.88}
                  />
                )}
                {pParallelSamples.length > 1 && (
                  <path
                    d={pointsToSvgPath(pParallelSamples)}
                    fill="none"
                    stroke={COLORS.amber}
                    strokeWidth={2.6}
                    opacity={0.88}
                  />
                )}
              </g>
            )}

            {/* 3D Geocentric Axes X, Y, Z */}
            {axesReveal > 0.01 && (
              <g opacity={axesReveal}>
                {[
                  { end: axisXEnd, label: 'X' },
                  { end: axisYEnd, label: 'Y' },
                  { end: axisZEnd, label: 'Z' },
                ].map((ax) => {
                  const curX = ELL_CX + (ax.end.x - ELL_CX) * axesReveal;
                  const curY = ELL_CY + (ax.end.y - ELL_CY) * axesReveal;
                  const ang = Math.atan2(curY - ELL_CY, curX - ELL_CX);
                  const head = 13 * Math.min(1, axesReveal * 1.4);
                  return (
                    <g key={ax.label}>
                      <line
                        x1={ELL_CX}
                        y1={ELL_CY}
                        x2={curX}
                        y2={curY}
                        stroke={COLORS.ink}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                      />
                      {axesReveal > 0.35 && (
                        <polygon
                          points={`${curX},${curY} ${curX - head * Math.cos(ang - 0.42)},${curY - head * Math.sin(ang - 0.42)} ${curX - head * Math.cos(ang + 0.42)},${curY - head * Math.sin(ang + 0.42)}`}
                          fill={COLORS.ink}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* Geocentric Origin O */}
            {originReveal > 0.01 && (
              <g opacity={originReveal}>
                <circle
                  cx={ELL_CX}
                  cy={ELL_CY}
                  r={14 * originReveal}
                  fill="rgba(184, 74, 57, 0.16)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2}
                />
                <circle cx={ELL_CX} cy={ELL_CY} r={6} fill={COLORS.brickRed} />
              </g>
            )}

            {/* Surface Point P(B, L, H) & Geocentric Vector */}
            {pointPReveal > 0.01 && (
              <g opacity={pointPReveal}>
                <line
                  x1={ELL_CX}
                  y1={ELL_CY}
                  x2={ELL_CX + (pElevated.x - ELL_CX) * pointPReveal}
                  y2={ELL_CY + (pElevated.y - ELL_CY) * pointPReveal}
                  stroke={COLORS.amber}
                  strokeWidth={2.6}
                  strokeDasharray="6 5"
                />
                <circle cx={pSurf.x} cy={pSurf.y} r={5.5} fill={COLORS.amber} />
                <circle
                  cx={pElevated.x}
                  cy={pElevated.y}
                  r={14}
                  fill="rgba(197, 139, 42, 0.18)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.2}
                />
                <circle
                  cx={pElevated.x}
                  cy={pElevated.y}
                  r={6.5}
                  fill={COLORS.brickRed}
                />
                {pointLabelReveal > 0.01 && (
                  <polyline
                    points={`${pElevated.x + 8},${pElevated.y - 12} ${656},${272}`}
                    fill="none"
                    stroke={COLORS.brickRed}
                    strokeWidth={2.2}
                    opacity={pointLabelReveal}
                  />
                )}
              </g>
            )}
          </g>
        )}

        {/* Right Panel: GCJ-02 Compact Plugin Card Waveform */}
        {pluginReveal > 0.01 && (
          <g opacity={pluginReveal}>
            <rect
              x={1130}
              y={216}
              width={600}
              height={216}
              rx={18}
              fill="rgba(247, 243, 235, 0.94)"
              stroke={COLORS.amber}
              strokeWidth={2.4}
            />
            <rect
              x={1205}
              y={278}
              width={450}
              height={76}
              rx={10}
              fill="rgba(197, 139, 42, 0.07)"
              stroke="rgba(197, 139, 42, 0.28)"
              strokeWidth={1.5}
            />
            <path
              d={wavePath}
              fill="none"
              stroke={COLORS.brickRed}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>

      {/* Node / Panel Header 1: CGCS2000 */}
      {leftNodeEnter > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: LEFT_CX,
            top: headerCenterY,
            transform: 'translate(-50%, -50%)',
            opacity: leftNodeEnter,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: splitP > 0.5 ? 2 : 6,
            padding: splitP > 0.5 ? '14px 36px' : '22px 44px',
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.slateBlue}`,
            borderRadius: 16,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.08)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: 38, color: COLORS.slateBlue, lineHeight: 1.2 }}>
            CGCS2000
          </div>
          <div style={{ fontSize: 30, color: COLORS.inkMuted, lineHeight: 1.2 }}>
            2000国家大地坐标系
          </div>
        </div>
      )}

      {/* Node / Panel Header 2: 火星坐标系 · GCJ-02 */}
      {rightNodeEnter > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: RIGHT_CX,
            top: headerCenterY,
            transform: 'translate(-50%, -50%)',
            opacity: rightNodeEnter,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: splitP > 0.5 ? 2 : 6,
            padding: splitP > 0.5 ? '14px 36px' : '22px 44px',
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.amber}`,
            borderRadius: 16,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.08)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: 38, color: COLORS.ink, lineHeight: 1.2 }}>
            火星坐标系
          </div>
          <div style={{ fontSize: 30, color: COLORS.brickRed, lineHeight: 1.2 }}>
            GCJ-02
          </div>
        </div>
      )}

      {/* Stage 1 Centered '?' Badge */}
      {questionOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: INQUIRY_Y,
            transform: 'translate(-50%, -50%)',
            opacity: questionOpacity,
            width: 88,
            height: 88,
            borderRadius: '50%',
            backgroundColor: 'rgba(252, 251, 245, 0.96)',
            border: `2.5px solid ${COLORS.slateBlue}`,
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.10)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 48,
            lineHeight: 1,
            color: COLORS.ink,
            pointerEvents: 'none',
          }}
        >
          <span style={{ lineHeight: 1, display: 'block', transform: 'translateY(-1px)' }}>?</span>
        </div>
      )}

      {/* Stage 2 Decisive '没有关系' Verdict Pill */}
      {verdictOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: INQUIRY_Y,
            transform: `translate(-50%, -50%) scale(${verdictScale})`,
            opacity: verdictOpacity,
            padding: '16px 40px',
            borderRadius: 999,
            backgroundColor: COLORS.paper,
            border: `3px solid ${COLORS.brickRed}`,
            boxShadow: '0 12px 32px rgba(184, 74, 57, 0.16)',
            fontSize: 44,
            color: COLORS.brickRed,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          没有关系
        </div>
      )}

      {/* Left Panel KaTeX Axis & Origin Labels */}
      {originReveal > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: ELL_CX + 16,
            top: ELL_CY + 10,
            opacity: originReveal,
            fontSize: 32,
            color: COLORS.brickRed,
            pointerEvents: 'none',
          }}
        >
          <MathTex math="O" />
        </div>
      )}

      {axesReveal > 0.5 && (
        <div
          style={{
            opacity: progress(axesReveal, 0.5, 1.0, easeOutCubic),
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: axisXEnd.x - 36,
              top: axisXEnd.y + 4,
              fontSize: 32,
              color: COLORS.ink,
            }}
          >
            <MathTex math="X" />
          </div>
          <div
            style={{
              position: 'absolute',
              left: axisYEnd.x + 14,
              top: axisYEnd.y - 18,
              fontSize: 32,
              color: COLORS.ink,
            }}
          >
            <MathTex math="Y" />
          </div>
          <div
            style={{
              position: 'absolute',
              left: axisZEnd.x - 14,
              top: axisZEnd.y - 44,
              fontSize: 32,
              color: COLORS.ink,
            }}
          >
            <MathTex math="Z" />
          </div>
        </div>
      )}

      {/* Point P(B, L, H) Callout */}
      {pointLabelReveal > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 585,
            top: 174,
            opacity: pointLabelReveal,
            padding: '10px 18px',
            borderRadius: 12,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.brickRed}`,
            boxShadow: '0 8px 20px rgba(31, 36, 33, 0.09)',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: 30, color: COLORS.brickRed }}>
            <MathTex math="P(B, L, H)" />
          </div>
          <div style={{ fontSize: 30, color: COLORS.ink }}>
            精准定位地球上每一点
          </div>
        </div>
      )}

      {/* CGCS2000 Ellipsoid Parameters Card (KaTeX) */}
      {paramsReveal > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: ELL_CX,
            top: 760,
            transform: 'translateX(-50%)',
            opacity: paramsReveal,
            display: 'flex',
            alignItems: 'center',
            gap: 36,
            padding: '16px 34px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.95)',
            border: `1.5px solid rgba(78, 101, 122, 0.35)`,
            boxShadow: '0 6px 20px rgba(31, 36, 33, 0.07)',
            fontSize: 32,
            color: COLORS.ink,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          <span>
            <MathTex math={`a = ${CGCS2000_PARAMS.a}`} />
          </span>
          <span
            style={{
              width: 1.5,
              height: 30,
              backgroundColor: COLORS.hairline,
            }}
          />
          <span>
            <MathTex math={`1/f = ${CGCS2000_PARAMS.invF}`} />
          </span>
        </div>
      )}

      {/* Right Panel: Compact GCJ-02 Plugin Text & Formula */}
      {pluginReveal > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 1130,
            top: 216,
            width: 600,
            height: 216,
            opacity: pluginReveal,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 34,
              color: COLORS.ink,
              lineHeight: 1.2,
            }}
          >
            加密算法插件
          </div>
          <div
            style={{
              position: 'absolute',
              top: 156,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 30,
              color: COLORS.inkMuted,
              lineHeight: 1.2,
            }}
          >
            <MathTex math="(\lambda, \varphi) \mapsto (\lambda + \Delta\lambda,\; \varphi + \Delta\varphi)" />
          </div>
        </div>
      )}

      {/* Right Panel Stage 4: Three Crossed-Out Absent Rows */}
      <div
        style={{
          position: 'absolute',
          left: 1130,
          top: 478,
          width: 600,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          pointerEvents: 'none',
        }}
      >
        {ABSENT_ITEMS.map((item) => {
          const rowEnter = progress(
            t,
            item.delay - 0.15,
            item.delay + 0.35,
            easeOutCubic
          );
          const strikeP = progress(
            t,
            item.delay + 0.25,
            item.delay + 0.75,
            easeInOutCubic
          );
          if (rowEnter <= 0.005) return null;

          return (
            <div
              key={item.label}
              style={{
                opacity: rowEnter,
                transform: `translateY(${(1 - rowEnter) * 14}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '20px 30px',
                borderRadius: 14,
                backgroundColor: 'rgba(247, 243, 235, 0.92)',
                border: `2px solid rgba(184, 74, 57, ${0.18 + 0.42 * strikeP})`,
                boxShadow: '0 6px 18px rgba(31, 36, 33, 0.06)',
              }}
            >
              {/* Crisp brickRed × badge */}
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(184, 74, 57, 0.12)',
                  border: `2px solid ${COLORS.brickRed}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 34,
                  color: COLORS.brickRed,
                  flexShrink: 0,
                  transform: `scale(${0.85 + 0.15 * strikeP})`,
                }}
              >
                ×
              </div>

              {/* Clean absence label (no strikethrough over 无) */}
              <div
                style={{
                  fontSize: 38,
                  color: COLORS.ink,
                  lineHeight: 1.25,
                }}
              >
                <span style={{ color: COLORS.brickRed }}>无</span>
                <span>{item.label.slice(1)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
