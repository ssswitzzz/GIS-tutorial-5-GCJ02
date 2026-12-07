import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  buildEllipsoidWireframe,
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
import {
  PART2_EARTH_CX,
  PART2_EARTH_CY,
  PART2_EARTH_FINAL_ROT_DEG,
  PART2_EARTH_RX,
  PART2_EARTH_RY,
  PART2_EARTH_TILT_DEG,
} from './Scene1EarthApproximation';

export interface Scene2GcjEncryptionPipelineProps {
  /** Local Part 2 time in seconds (`frame / fps`), in [19.2, 39.1]. */
  t: number;
}

function buildSineWavePath(
  x0: number,
  y0: number,
  width: number,
  amp1: number,
  amp2: number,
  phase: number,
  samples = 90
): string {
  const parts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = x0 + u * width;
    const envelope = Math.sin(u * Math.PI);
    const y =
      y0 +
      envelope *
        (amp1 * Math.sin(u * Math.PI * 3.5 + phase) +
          amp2 * Math.cos(u * Math.PI * 6.0 - phase * 0.7));
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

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

export const Scene2GcjEncryptionPipeline: React.FC<
  Scene2GcjEncryptionPipelineProps
> = ({ t }) => {
  // Smooth scene exit fade at end of Scene 2B
  const sceneExitOpacity = 1 - progress(t, 38.5, 39.08, easeInOutCubic);

  // --- 19.20 - 23.40s: Exact Handoff Ellipsoid -> Muted Reference Badge ---
  const axesFadeOut = 1 - progress(t, 19.3, 20.3, easeOutCubic);
  const glideP = progress(t, 19.6, 22.6, easeInOutCubic);

  const ellipsoidCx = PART2_EARTH_CX + (295 - PART2_EARTH_CX) * glideP;
  const ellipsoidCy = PART2_EARTH_CY + (205 - PART2_EARTH_CY) * glideP;
  const ellipsoidScale = 1 + (0.35 - 1) * glideP;

  // Fade the muted reference badge out cleanly as the 3-column pipeline opens
  const refBadgeFadeOut = 1 - progress(t, 28.5, 29.4, easeInOutCubic);
  const ellipsoidOpacity =
    (1 - 0.36 * glideP) * refBadgeFadeOut * sceneExitOpacity;
  const refBoxOpacity =
    progress(t, 21.6, 22.6, easeOutCubic) * refBadgeFadeOut * sceneExitOpacity;

  const wireframe = buildEllipsoidWireframe(
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    PART2_EARTH_RX,
    PART2_EARTH_RY,
    PART2_EARTH_FINAL_ROT_DEG,
    PART2_EARTH_TILT_DEG
  );

  const axisXEnd = projectAxis3D(
    1,
    0,
    0,
    PART2_EARTH_FINAL_ROT_DEG,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    342
  );
  const axisYEnd = projectAxis3D(
    0,
    1,
    0,
    PART2_EARTH_FINAL_ROT_DEG,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    342
  );
  const axisZEnd = projectAxis3D(
    0,
    0,
    1,
    PART2_EARTH_FINAL_ROT_DEG,
    PART2_EARTH_TILT_DEG,
    PART2_EARTH_CX,
    PART2_EARTH_CY,
    296
  );

  // --- 23.40 - 29.00s: Central GCJ-02 Encryption Algorithm Module ---
  const pluginOpacity =
    progress(t, 23.4, 24.6, easeOutCubic) * sceneExitOpacity;
  const pluginScale = interp(t, 23.4, 24.7, 0.94, 1.0, easeOutCubic);

  // --- 29.00 - 39.10s: Full Encryption Pipeline ---
  const leftCardOpacity =
    progress(t, 29.0, 29.9, easeOutCubic) * sceneExitOpacity;
  const leftConduitP = progress(t, 29.5, 30.5, easeOutCubic);
  const rightConduitP = progress(t, 31.0, 32.0, easeOutCubic);
  const rightCardOpacity =
    progress(t, 31.5, 32.5, easeOutCubic) * sceneExitOpacity;
  const topBannerOpacity =
    fadeInOut(t, 32.0, 32.8, 38.4, 39.05, easeInOutCubic);

  // Deterministic flowing packets along left and right conduits
  const flowActiveIn = progress(t, 30.2, 30.8, easeOutCubic);
  const flowActiveOut = progress(t, 31.8, 32.4, easeOutCubic);
  const inPhase1 = ((t - 29.5) * 0.48) % 1;
  const inPhase2 = ((t - 29.5) * 0.48 + 0.5) % 1;
  const outPhase1 = ((t - 31.0) * 0.48) % 1;
  const outPhase2 = ((t - 31.0) * 0.48 + 0.5) % 1;

  const wavePathPrimary = buildSineWavePath(32, 58, 372, 26, 10, t * 2.5);
  const wavePathSecondary = buildSineWavePath(
    32,
    58,
    372,
    16,
    8,
    t * 2.5 + 1.4
  );

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* Muted Reference Badge Frame (top-left, 21.6s .. 29.4s) */}
      {refBoxOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 84,
            width: 414,
            height: 274,
            borderRadius: 18,
            backgroundColor: 'rgba(247, 243, 235, 0.90)',
            border: '1.5px solid rgba(31, 36, 33, 0.14)',
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.06)',
            opacity: refBoxOpacity,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 18,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
            }}
          >
            未重定义地球形状 · 参考椭球
          </div>
        </div>
      )}

      {/* Hand-off Ellipsoid SVG (glides smoothly from center to top-left badge) */}
      {ellipsoidOpacity > 0.01 && (
        <svg
          width={DESIGN_WIDTH}
          height={DESIGN_HEIGHT}
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: ellipsoidOpacity,
            pointerEvents: 'none',
          }}
        >
          <g
            transform={`translate(${ellipsoidCx}, ${ellipsoidCy}) scale(${ellipsoidScale}) translate(${-PART2_EARTH_CX}, ${-PART2_EARTH_CY})`}
          >
            <path
              d={wireframe.outlinePath}
              fill="rgba(78, 101, 122, 0.08)"
              stroke={COLORS.slateBlue}
              strokeWidth={3}
            />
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
            <g fill="none" stroke={COLORS.slateBlue} strokeWidth={2.6}>
              {wireframe.equatorFront.map((d, i) => (
                <path key={`ef-${i}`} d={d} />
              ))}
              {wireframe.primeMeridianFront.map((d, i) => (
                <path key={`pf-${i}`} d={d} />
              ))}
            </g>

            {/* Geocentric O and X, Y, Z axes fading cleanly over 19.3..20.3s */}
            {axesFadeOut > 0.01 && (
              <g opacity={axesFadeOut}>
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
                  </g>
                ))}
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

      {/* O, X, Y, Z KaTeX labels fading cleanly over 19.3..20.3s */}
      {axesFadeOut > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: PART2_EARTH_CX - 34,
              top: PART2_EARTH_CY - 44,
              opacity: axesFadeOut,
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
                opacity: axesFadeOut,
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

      {/* Top Summary Banner during Pipeline Stage (32.0..39.0s) */}
      {topBannerOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 66,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: topBannerOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 30px',
              borderRadius: 999,
              backgroundColor: 'rgba(247, 243, 235, 0.95)',
              border: '1.5px solid rgba(31, 36, 33, 0.16)',
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: COLORS.brickRed,
              }}
            />
            民用地图公开出版与上网前 · 必须经过加密偏移
          </div>
        </div>
      )}

      {/* Pipeline Conduits & Flowing Packets (29.5s .. 39.1s) */}
      {(leftConduitP > 0.01 || rightConduitP > 0.01) && (
        <svg
          width={DESIGN_WIDTH}
          height={DESIGN_HEIGHT}
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: sceneExitOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Left Conduit: 真实经纬度 (485) -> GCJ-02 插件 (705) */}
          {leftConduitP > 0.01 && (
            <g>
              <line
                x1={485}
                y1={480}
                x2={485 + 215 * leftConduitP}
                y2={480}
                stroke={COLORS.slateBlue}
                strokeWidth={4}
                strokeLinecap="round"
              />
              {leftConduitP > 0.85 && (
                <polygon
                  points={drawArrowHead(485, 480, 704, 480, 14)}
                  fill={COLORS.slateBlue}
                  opacity={(leftConduitP - 0.85) / 0.15}
                />
              )}
              {flowActiveIn > 0.01 &&
                [inPhase1, inPhase2].map((p, i) => {
                  const px = 505 + p * 175;
                  const fade = Math.sin(p * Math.PI);
                  return (
                    <g key={`in-pkt-${i}`} opacity={flowActiveIn * fade}>
                      <circle cx={px} cy={480} r={8} fill={COLORS.slateBlue} />
                      <circle
                        cx={px}
                        cy={480}
                        r={14}
                        fill="none"
                        stroke={COLORS.slateBlue}
                        strokeWidth={1.6}
                        opacity={0.45}
                      />
                    </g>
                  );
                })}
            </g>
          )}

          {/* Right Conduit: GCJ-02 插件 (1215) -> 对外展示地图 (1435) */}
          {rightConduitP > 0.01 && (
            <g>
              <line
                x1={1215}
                y1={480}
                x2={1215 + 215 * rightConduitP}
                y2={480}
                stroke={COLORS.brickRed}
                strokeWidth={4}
                strokeLinecap="round"
              />
              {rightConduitP > 0.85 && (
                <polygon
                  points={drawArrowHead(1215, 480, 1434, 480, 14)}
                  fill={COLORS.brickRed}
                  opacity={(rightConduitP - 0.85) / 0.15}
                />
              )}
              {flowActiveOut > 0.01 &&
                [outPhase1, outPhase2].map((p, i) => {
                  const px = 1235 + p * 175;
                  const fade = Math.sin(p * Math.PI);
                  return (
                    <g key={`out-pkt-${i}`} opacity={flowActiveOut * fade}>
                      <circle cx={px} cy={480} r={8} fill={COLORS.brickRed} />
                      <circle
                        cx={px}
                        cy={480}
                        r={14}
                        fill="none"
                        stroke={COLORS.brickRed}
                        strokeWidth={1.6}
                        opacity={0.45}
                      />
                    </g>
                  );
                })}
            </g>
          )}
        </svg>
      )}

      {/* Floating Packet Labels along Conduits */}
      {flowActiveIn > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 595,
            top: 422,
            transform: 'translate(-50%, -50%)',
            opacity: flowActiveIn * sceneExitOpacity,
            padding: '4px 14px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.94)',
            border: `1.5px solid ${COLORS.slateBlue}`,
            color: COLORS.slateBlue,
            fontSize: 30,
            fontWeight: TYPOGRAPHY.defaultWeight,
            pointerEvents: 'none',
          }}
        >
          送入计算
        </div>
      )}

      {flowActiveOut > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 1325,
            top: 422,
            transform: 'translate(-50%, -50%)',
            opacity: flowActiveOut * sceneExitOpacity,
            padding: '4px 14px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.94)',
            border: `1.5px solid ${COLORS.brickRed}`,
            color: COLORS.brickRed,
            fontSize: 30,
            fontWeight: TYPOGRAPHY.defaultWeight,
            pointerEvents: 'none',
          }}
        >
          + 偏移
        </div>
      )}

      {/* Left Input Card: 真实经纬度 (29.0s .. 39.1s) */}
      {leftCardOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 95,
            top: 345,
            width: 390,
            height: 270,
            borderRadius: 20,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.slateBlue}`,
            boxShadow: '0 12px 32px rgba(31, 36, 33, 0.09)',
            opacity: leftCardOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            padding: 24,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            真实经纬度
          </div>
          <div
            style={{
              padding: '10px 26px',
              borderRadius: 12,
              backgroundColor: 'rgba(78, 101, 122, 0.10)',
              color: COLORS.slateBlue,
              fontSize: 40,
              fontWeight: TYPOGRAPHY.defaultWeight,
            }}
          >
            <MathTex math="(\lambda,\ \varphi)" />
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
            }}
          >
            原始测绘坐标
          </div>
        </div>
      )}

      {/* Center Plugin Module: GCJ-02 地理坐标加密算法 (23.4s .. 39.1s) */}
      {pluginOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 710,
            top: 295,
            width: 500,
            height: 370,
            borderRadius: 22,
            backgroundColor: 'rgba(247, 243, 235, 0.98)',
            border: `2.5px solid ${COLORS.amber}`,
            boxShadow: '0 16px 42px rgba(31, 36, 33, 0.12)',
            opacity: pluginOpacity,
            transform: `scale(${pluginScale})`,
            transformOrigin: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 20px',
            boxSizing: 'border-box',
          }}
        >
          {/* Editorial origin stamp */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '4px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(184, 74, 57, 0.10)',
              border: `1px solid ${COLORS.brickRed}`,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.brickRed,
            }}
          >
            2002 · 原国家测绘局
          </div>

          <div
            style={{
              fontSize: 36,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            GCJ-02 地理坐标加密算法
          </div>

          {/* Animated perturbation waveform box */}
          <div
            style={{
              width: 436,
              height: 116,
              borderRadius: 12,
              backgroundColor: '#EFE9DB',
              border: '1px solid rgba(31, 36, 33, 0.12)',
              overflow: 'hidden',
            }}
          >
            <svg width={436} height={116} viewBox="0 0 436 116">
              <line
                x1={16}
                y1={58}
                x2={420}
                y2={58}
                stroke="rgba(78, 101, 122, 0.35)"
                strokeWidth={1.6}
                strokeDasharray="6 6"
              />
              <path
                d={wavePathSecondary}
                fill="none"
                stroke={COLORS.amber}
                strokeWidth={2.4}
                opacity={0.75}
              />
              <path
                d={wavePathPrimary}
                fill="none"
                stroke={COLORS.brickRed}
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Perturbation output equation */}
          <div
            style={{
              fontSize: 25,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.brickRed,
              whiteSpace: 'nowrap',
            }}
          >
            <MathTex math="(\lambda', \varphi') = (\lambda + \Delta\lambda, \varphi + \Delta\varphi)" />
          </div>
        </div>
      )}

      {/* Right Output Card: 对外展示 · 民用互联网地图 (31.5s .. 39.1s) */}
      {rightCardOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 1435,
            top: 295,
            width: 400,
            height: 370,
            borderRadius: 20,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.brickRed}`,
            boxShadow: '0 12px 32px rgba(31, 36, 33, 0.10)',
            opacity: rightCardOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 24px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              padding: '4px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(197, 139, 42, 0.16)',
              color: COLORS.ink,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
            }}
          >
            对外展示
          </div>

          <div
            style={{
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            民用互联网地图
          </div>

          {/* Mini editorial map showing road offset */}
          <div
            style={{
              width: 344,
              height: 146,
              borderRadius: 12,
              backgroundColor: '#EAE2D0',
              border: '1px solid rgba(31, 36, 33, 0.14)',
              overflow: 'hidden',
            }}
          >
            <svg width={344} height={146} viewBox="0 0 344 146">
              {/* Subtle grid */}
              <g stroke="rgba(31, 36, 33, 0.08)" strokeWidth={1}>
                <line x1={86} y1={0} x2={86} y2={146} />
                <line x1={172} y1={0} x2={172} y2={146} />
                <line x1={258} y1={0} x2={258} y2={146} />
                <line x1={0} y1={48} x2={344} y2={48} />
                <line x1={0} y1={98} x2={344} y2={98} />
              </g>
              {/* True underlying road (dashed slateBlue) */}
              <path
                d="M 24 114 Q 168 88 320 56"
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={5}
                strokeDasharray="8 6"
                opacity={0.75}
              />
              {/* Shifted displayed civil road (amber) */}
              <path
                d="M 48 92 Q 192 66 336 34"
                fill="none"
                stroke={COLORS.amber}
                strokeWidth={8}
                strokeLinecap="round"
              />
              {/* Offset vector */}
              <line
                x1={168}
                y1={88}
                x2={190}
                y2={68}
                stroke={COLORS.brickRed}
                strokeWidth={2.8}
              />
              <polygon
                points={drawArrowHead(168, 88, 192, 66, 9)}
                fill={COLORS.brickRed}
              />
              <circle cx={168} cy={88} r={4} fill={COLORS.slateBlue} />
            </svg>
          </div>

          <div
            style={{
              fontSize: 27,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.brickRed,
              whiteSpace: 'nowrap',
            }}
          >
            <MathTex math="(\lambda+\Delta\lambda,\ \varphi+\Delta\varphi)" />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
