import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_WIDTH } from '../../config/videoConfig';
import {
  buildEllipsoidWireframe,
  generateEarthApproximationPath,
  projectAxis3D,
} from '../../design/geodesyGeometry';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene1EarthApproximationProps {
  /** Local Part 2 time in seconds (`frame / fps`), in [0, 19.2]. */
  t: number;
}

export const PART2_EARTH_CX = 960;
export const PART2_EARTH_CY = 465;
export const PART2_EARTH_RX = 268;
export const PART2_EARTH_RY = 218;
export const PART2_EARTH_TILT_DEG = 16;
export const PART2_EARTH_FINAL_ROT_DEG = -24;

// Subtle stylized landmass silhouettes clipped to the Earth silhouette (world space around 960, 465)
const LANDMASS_BLOBS: readonly string[] = [
  'M 830 340 Q 890 305 945 335 Q 995 360 970 420 Q 920 455 865 425 Q 810 390 830 340 Z',
  'M 1015 355 Q 1085 335 1135 385 Q 1165 445 1110 495 Q 1045 510 1010 455 Q 990 400 1015 355 Z',
  'M 885 485 Q 945 475 975 525 Q 985 595 925 615 Q 875 595 865 540 Q 860 500 885 485 Z',
  'M 755 430 Q 795 405 820 445 Q 830 500 785 525 Q 740 505 740 460 Z',
];

function drawArrowHead(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  size = 13
): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const p1x = x2 - size * Math.cos(angle - 0.42);
  const p1y = y2 - size * Math.sin(angle - 0.42);
  const p2x = x2 - size * Math.cos(angle + 0.42);
  const p2y = y2 - size * Math.sin(angle + 0.42);
  return `${x2.toFixed(1)},${y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
}

export const Scene1EarthApproximation: React.FC<
  Scene1EarthApproximationProps
> = ({ t }) => {
  // --- 0.00 - 2.80s: Chapter Title ---
  const titleOpacity = fadeInOut(t, 0.0, 0.45, 2.35, 2.95, easeInOutCubic);
  const titleY = interp(t, 0.0, 0.45, 18, 0, easeOutCubic);
  const titleRuleScale = progress(t, 0.18, 0.8, easeOutCubic);

  // --- 2.80 - 7.50s: Contrast Framing + Central Earth Entry ---
  const framingOpacity = fadeInOut(t, 2.9, 3.5, 7.0, 7.6, easeInOutCubic);
  const earthOpacity = progress(t, 3.05, 3.9, easeOutCubic);
  const earthScale = interp(t, 3.05, 4.1, 0.9, 1.0, easeOutCubic);

  // --- 7.50 - 19.20s: Three-stage Continuous Earth Approximation ---
  const railOpacity = fadeInOut(t, 7.3, 8.1, 18.8, 19.18, easeInOutCubic);

  // Stage 1 (7.50..11.20s): Rugged surface -> Geoid
  const roughAmp = interp(t, 7.8, 10.3, 18, 0, easeInOutCubic);
  // Stage 2 (11.50..15.60s): Geoid -> Reference Ellipsoid
  const geoidAmp =
    t < 11.4
      ? interp(t, 7.8, 10.3, 11, 13, easeInOutCubic)
      : interp(t, 11.5, 13.4, 13, 0, easeInOutCubic);

  const earthOutlinePath = generateEarthApproximationPath(
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    PART2_EARTH_RX,
    PART2_EARTH_RY,
    roughAmp,
    geoidAmp,
    240
  );

  // Inner geoid equipotential contour hint (visible in stage 1)
  const geoidContourOpacity = fadeInOut(
    t,
    8.6,
    9.6,
    11.5,
    12.8,
    easeInOutCubic
  );
  const geoidInnerPath1 = generateEarthApproximationPath(
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    PART2_EARTH_RX * 0.78,
    PART2_EARTH_RY * 0.78,
    0,
    geoidAmp * 0.75,
    160
  );
  const geoidInnerPath2 = generateEarthApproximationPath(
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    PART2_EARTH_RX * 0.54,
    PART2_EARTH_RY * 0.54,
    0,
    geoidAmp * 0.5,
    140
  );

  // Landmass tint fades out as earth abstracts into geometric ellipsoid
  const landmassOpacity =
    earthOpacity * (1 - progress(t, 11.4, 13.0, easeInOutCubic)) * 0.55;

  // Wireframe rotation settles cleanly at -24 deg by 17.50s for exact handoff to Scene 2B
  const rotLonDeg = interp(
    t,
    11.5,
    17.5,
    -38,
    PART2_EARTH_FINAL_ROT_DEG,
    easeInOutCubic
  );
  const wireframeOpacity = progress(t, 12.1, 13.5, easeOutCubic);
  const wireframe = buildEllipsoidWireframe(
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    PART2_EARTH_RX,
    PART2_EARTH_RY,
    rotLonDeg,
    PART2_EARTH_TILT_DEG
  );

  // Stage 2 semi-axis a/b & flattening f callouts (13.20..15.90s)
  const paramDimOpacity = fadeInOut(
    t,
    13.2,
    13.9,
    15.35,
    16.05,
    easeInOutCubic
  );

  // Stage 3: Geocentric Origin O & X, Y, Z 3D axes (15.60..19.20s)
  const originOpacity = progress(t, 15.65, 16.35, easeOutCubic);
  const axisExtendP = progress(t, 16.0, 17.65, easeOutCubic);
  const axisOpacity = progress(t, 15.95, 16.5, easeOutCubic);

  const axisScaleXY = 342 * axisExtendP;
  const axisScaleZ = 296 * axisExtendP;
  const axisXEnd = projectAxis3D(
    1,
    0,
    0,
    rotLonDeg,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    axisScaleXY
  );
  const axisYEnd = projectAxis3D(
    0,
    1,
    0,
    rotLonDeg,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    axisScaleXY
  );
  const axisZEnd = projectAxis3D(
    0,
    0,
    1,
    rotLonDeg,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    axisScaleZ
  );

  // Stage label banners (top-center)
  const stage1HeaderOpacity = fadeInOut(
    t,
    7.6,
    8.2,
    11.1,
    11.6,
    easeInOutCubic
  );
  const stage2HeaderOpacity = fadeInOut(
    t,
    11.6,
    12.2,
    15.4,
    15.9,
    easeInOutCubic
  );
  const stage3HeaderOpacity = fadeInOut(
    t,
    15.9,
    16.5,
    18.8,
    19.18,
    easeInOutCubic
  );

  // Active stage index for bottom 3-step rail (0 = geoid, 1 = ellipsoid, 2 = datum)
  const activeStep = t < 11.4 ? 0 : t < 15.65 ? 1 : 2;

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* 0.00 - 2.95s: Chapter Opening Title */}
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
              fontSize: 96,
              fontWeight: TYPOGRAPHY.defaultWeight,
              letterSpacing: TYPOGRAPHY.letterSpacing,
              color: COLORS.ink,
              lineHeight: 1.15,
            }}
          >
            什么是火星坐标系？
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

      {/* 2.90 - 7.60s: Framing Pill ("火星坐标系 ≠ 传统地理坐标系") */}
      {framingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 58,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: framingOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 20,
              padding: '12px 30px',
              borderRadius: 999,
              backgroundColor: 'rgba(247, 243, 235, 0.94)',
              border: '1.5px solid rgba(31, 36, 33, 0.16)',
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.07)',
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            <span style={{ color: COLORS.amber }}>火星坐标系</span>
            <span style={{ color: COLORS.brickRed, fontSize: 36 }}>≠</span>
            <span style={{ color: COLORS.slateBlue }}>传统地理坐标系</span>
          </div>
        </div>
      )}

      {/* 7.60 - 19.20s: Stage Title Banners (top-center) */}
      {[
        {
          op: stage1HeaderOpacity,
          tag: '一级逼近',
          title: '大地水准面',
          sub: '贴近海平面的重力等位面',
          accent: COLORS.slateBlue,
        },
        {
          op: stage2HeaderOpacity,
          tag: '二级逼近',
          title: '参考椭球体',
          sub: '规则几何体 · 定义形状与大小',
          accent: COLORS.slateBlue,
        },
        {
          op: stage3HeaderOpacity,
          tag: '三级逼近',
          title: '大地基准面',
          sub: '定位原点 O 与三维坐标轴方向',
          accent: COLORS.brickRed,
        },
      ].map((hdr) =>
        hdr.op > 0.01 ? (
          <div
            key={hdr.tag}
            style={{
              position: 'absolute',
              top: 54,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              opacity: hdr.op,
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
                backgroundColor: 'rgba(247, 243, 235, 0.94)',
                border: '1.5px solid rgba(31, 36, 33, 0.16)',
                boxShadow: '0 8px 24px rgba(31, 36, 33, 0.07)',
                fontSize: 34,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
              }}
            >
              <span
                style={{
                  padding: '2px 14px',
                  borderRadius: 999,
                  backgroundColor: hdr.accent,
                  color: COLORS.paper,
                  fontSize: 28,
                }}
              >
                {hdr.tag}
              </span>
              <span>{hdr.title}</span>
              <span style={{ color: COLORS.inkMuted, fontSize: 30 }}>
                · {hdr.sub}
              </span>
            </div>
          </div>
        ) : null
      )}

      {/* Central Continuous Earth Approximation SVG */}
      {earthOpacity > 0.01 && (
        <svg
          width={DESIGN_WIDTH}
          height={940}
          viewBox={`0 0 ${DESIGN_WIDTH} 940`}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            opacity: earthOpacity,
            pointerEvents: 'none',
          }}
        >
          <defs>
            <clipPath id="part2-earth-clip">
              <path d={earthOutlinePath} />
            </clipPath>
          </defs>

          <g
            transform={`translate(${PART2_EARTH_CX}, ${PART2_EARTH_CY}) scale(${earthScale}) translate(${-PART2_EARTH_CX}, ${-PART2_EARTH_CY})`}
          >
            {/* Soft warm-paper body fill */}
            <path
              d={earthOutlinePath}
              fill={
                t < 11.4 ? '#E3DCCB' : 'rgba(78, 101, 122, 0.08)'
              }
            />

            {/* Clipped interior landmass / geoid / back wireframe */}
            <g clipPath="url(#part2-earth-clip)">
              {landmassOpacity > 0.01 && (
                <g opacity={landmassOpacity}>
                  {LANDMASS_BLOBS.map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      fill={i % 2 === 0 ? '#BCC7B4' : '#C9C0AA'}
                      stroke="rgba(83, 91, 85, 0.25)"
                      strokeWidth={1.5}
                    />
                  ))}
                </g>
              )}

              {geoidContourOpacity > 0.01 && (
                <g
                  opacity={geoidContourOpacity}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeDasharray="10 8"
                >
                  <path d={geoidInnerPath1} strokeWidth={1.8} opacity={0.55} />
                  <path d={geoidInnerPath2} strokeWidth={1.6} opacity={0.4} />
                </g>
              )}
            </g>

            {/* Back wireframe meridians & parallels */}
            {wireframeOpacity > 0.01 && (
              <g opacity={wireframeOpacity}>
                <g
                  fill="none"
                  stroke="rgba(78, 101, 122, 0.22)"
                  strokeWidth={1.4}
                  strokeDasharray="6 6"
                >
                  {wireframe.backMeridians.map((d, i) => (
                    <path key={`bm-${i}`} d={d} />
                  ))}
                  {wireframe.backParallels.map((d, i) => (
                    <path key={`bp-${i}`} d={d} />
                  ))}
                </g>

                {/* Front wireframe meridians & parallels */}
                <g
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={1.7}
                  opacity={0.72}
                >
                  {wireframe.frontMeridians.map((d, i) => (
                    <path key={`fm-${i}`} d={d} />
                  ))}
                  {wireframe.frontParallels.map((d, i) => (
                    <path key={`fp-${i}`} d={d} />
                  ))}
                </g>

                {/* Emphasized Equator & Prime Meridian */}
                <g
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={2.6}
                >
                  {wireframe.equatorFront.map((d, i) => (
                    <path key={`ef-${i}`} d={d} />
                  ))}
                  {wireframe.primeMeridianFront.map((d, i) => (
                    <path key={`pf-${i}`} d={d} />
                  ))}
                </g>
              </g>
            )}

            {/* Outer silhouette contour */}
            <path
              d={earthOutlinePath}
              fill="none"
              stroke={t < 11.4 ? COLORS.ink : COLORS.slateBlue}
              strokeWidth={3}
            />

            {/* Stage 2: Semi-major axis (a) and Semi-minor axis (b) geometry */}
            {paramDimOpacity > 0.01 && (
              <g opacity={paramDimOpacity}>
                <circle
                  cx={PART2_EARTH_CX}
                  cy={PART2_EARTH_CY}
                  r={5}
                  fill={COLORS.amber}
                />
                {/* Semi-major axis a */}
                <line
                  x1={PART2_EARTH_CX}
                  y1={PART2_EARTH_CY}
                  x2={PART2_EARTH_CX + PART2_EARTH_RX}
                  y2={PART2_EARTH_CY}
                  stroke={COLORS.amber}
                  strokeWidth={3}
                />
                <polygon
                  points={drawArrowHead(
                    PART2_EARTH_CX,
                    PART2_EARTH_CY,
                    PART2_EARTH_CX + PART2_EARTH_RX,
                    PART2_EARTH_CY,
                    11
                  )}
                  fill={COLORS.amber}
                />
                {/* Semi-minor axis b */}
                <line
                  x1={PART2_EARTH_CX}
                  y1={PART2_EARTH_CY}
                  x2={PART2_EARTH_CX}
                  y2={PART2_EARTH_CY - PART2_EARTH_RY}
                  stroke={COLORS.brickRed}
                  strokeWidth={3}
                />
                <polygon
                  points={drawArrowHead(
                    PART2_EARTH_CX,
                    PART2_EARTH_CY,
                    PART2_EARTH_CX,
                    PART2_EARTH_CY - PART2_EARTH_RY,
                    11
                  )}
                  fill={COLORS.brickRed}
                />
              </g>
            )}

            {/* Stage 3: Geocentric Origin O & X, Y, Z 3D Coordinate Axes */}
            {axisOpacity > 0.01 && (
              <g opacity={axisOpacity}>
                {[
                  { end: axisXEnd, color: COLORS.brickRed },
                  { end: axisYEnd, color: COLORS.ink },
                  { end: axisZEnd, color: COLORS.ink },
                ].map((ax, idx) => (
                  <g key={idx}>
                    <line
                      x1={PART2_EARTH_CX}
                      y1={PART2_EARTH_CY}
                      x2={ax.end.x}
                      y2={ax.end.y}
                      stroke={ax.color}
                      strokeWidth={3.2}
                      strokeLinecap="round"
                    />
                    {axisExtendP > 0.4 && (
                      <polygon
                        points={drawArrowHead(
                          PART2_EARTH_CX,
                          PART2_EARTH_CY,
                          ax.end.x,
                          ax.end.y,
                          13
                        )}
                        fill={ax.color}
                      />
                    )}
                  </g>
                ))}
              </g>
            )}

            {originOpacity > 0.01 && (
              <g opacity={originOpacity}>
                <circle
                  cx={PART2_EARTH_CX}
                  cy={PART2_EARTH_CY}
                  r={14}
                  fill="rgba(184, 74, 57, 0.16)"
                />
                <circle
                  cx={PART2_EARTH_CX}
                  cy={PART2_EARTH_CY}
                  r={7}
                  fill={COLORS.brickRed}
                  stroke={COLORS.paper}
                  strokeWidth={2}
                />
              </g>
            )}
          </g>
        </svg>
      )}

      {/* Stage 2 KaTeX Labels: a, b, and flattening f */}
      {paramDimOpacity > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: PART2_EARTH_CX + PART2_EARTH_RX * 0.52,
              top: PART2_EARTH_CY + 14,
              transform: 'translate(-50%, 0)',
              opacity: paramDimOpacity,
              backgroundColor: 'transparent',
              textShadow:
                '0 0 10px rgba(252, 251, 245, 0.95), 0 0 4px rgba(252, 251, 245, 1)',
              color: COLORS.amber,
              fontSize: 32,
              fontWeight: TYPOGRAPHY.defaultWeight,
              pointerEvents: 'none',
            }}
          >
            <MathTex math="a" />
          </div>
          <div
            style={{
              position: 'absolute',
              left: PART2_EARTH_CX + 18,
              top: PART2_EARTH_CY - PART2_EARTH_RY * 0.56,
              transform: 'translate(0, -50%)',
              opacity: paramDimOpacity,
              backgroundColor: 'transparent',
              textShadow:
                '0 0 10px rgba(252, 251, 245, 0.95), 0 0 4px rgba(252, 251, 245, 1)',
              color: COLORS.brickRed,
              fontSize: 32,
              fontWeight: TYPOGRAPHY.defaultWeight,
              pointerEvents: 'none',
            }}
          >
            <MathTex math="b" />
          </div>

          {/* Side parameter summary card */}
          <div
            style={{
              position: 'absolute',
              left: 1325,
              top: 360,
              opacity: paramDimOpacity,
              padding: '18px 26px',
              borderRadius: 14,
              backgroundColor: 'rgba(247, 243, 235, 0.95)',
              border: '1.5px solid rgba(31, 36, 33, 0.16)',
              boxShadow: '0 10px 28px rgba(31, 36, 33, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            <div>
              长半轴 <MathTex math="a" style={{ color: COLORS.amber }} />
            </div>
            <div>
              短半轴 <MathTex math="b" style={{ color: COLORS.brickRed }} />
            </div>
            <div>
              扁率{' '}
              <MathTex
                math="f = \frac{a - b}{a}"
                style={{ color: COLORS.slateBlue }}
              />
            </div>
          </div>
        </>
      )}

      {/* Stage 3 KaTeX Labels: Origin O & Axes X, Y, Z */}
      {originOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: PART2_EARTH_CX - 34,
            top: PART2_EARTH_CY - 44,
            opacity: originOpacity,
            backgroundColor: 'transparent',
            textShadow:
              '0 0 10px rgba(252, 251, 245, 0.95), 0 0 4px rgba(252, 251, 245, 1)',
            color: COLORS.brickRed,
            fontSize: 32,
            fontWeight: TYPOGRAPHY.defaultWeight,
            pointerEvents: 'none',
          }}
        >
          <MathTex math="O" />
        </div>
      )}

      {axisOpacity > 0.01 && axisExtendP > 0.6 && (
        <>
          {[
            { pos: axisXEnd, tex: 'X', dx: -26, dy: 24, color: COLORS.brickRed },
            { pos: axisYEnd, tex: 'Y', dx: 24, dy: 12, color: COLORS.ink },
            { pos: axisZEnd, tex: 'Z', dx: 0, dy: -32, color: COLORS.ink },
          ].map((lbl) => (
            <div
              key={lbl.tex}
              style={{
                position: 'absolute',
                left: lbl.pos.x + lbl.dx,
                top: lbl.pos.y + lbl.dy,
                transform: 'translate(-50%, -50%)',
                opacity: axisOpacity * ((axisExtendP - 0.6) / 0.4),
                backgroundColor: 'transparent',
                textShadow:
                  '0 0 10px rgba(252, 251, 245, 0.95), 0 0 4px rgba(252, 251, 245, 1)',
                color: lbl.color,
                fontSize: 32,
                fontWeight: TYPOGRAPHY.defaultWeight,
                pointerEvents: 'none',
              }}
            >
              <MathTex math={lbl.tex} />
            </div>
          ))}
        </>
      )}

      {/* Bottom 3-Step Approximation Progress Rail (y = 855, strictly above subtitle zone y = 950) */}
      {railOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 842,
            display: 'flex',
            justifyContent: 'center',
            opacity: railOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 18,
              padding: '10px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(247, 243, 235, 0.94)',
              border: '1.5px solid rgba(31, 36, 33, 0.16)',
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
            }}
          >
            {[
              { label: '① 大地水准面', idx: 0 },
              { label: '② 参考椭球体', idx: 1 },
              { label: '③ 大地基准面', idx: 2 },
            ].map((step, i) => {
              const isActive = activeStep === step.idx;
              const isDone = activeStep > step.idx;
              return (
                <React.Fragment key={step.label}>
                  {i > 0 && (
                    <div
                      style={{
                        width: 44,
                        height: 2,
                        backgroundColor: isDone || isActive
                          ? COLORS.slateBlue
                          : 'rgba(31, 36, 33, 0.18)',
                      }}
                    />
                  )}
                  <div
                    style={{
                      padding: '6px 18px',
                      borderRadius: 999,
                      backgroundColor: isActive
                        ? step.idx === 2
                          ? COLORS.brickRed
                          : COLORS.slateBlue
                        : 'transparent',
                      color: isActive
                        ? COLORS.paper
                        : isDone
                          ? COLORS.ink
                          : COLORS.inkMuted,
                      fontSize: 30,
                      fontWeight: TYPOGRAPHY.defaultWeight,
                      letterSpacing: TYPOGRAPHY.letterSpacing,
                    }}
                  >
                    {step.label}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
