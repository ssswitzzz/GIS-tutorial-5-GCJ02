import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH, PART4_CONFIG } from '../../config/videoConfig';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';
import { hasPublicFile } from '../../utils/staticAsset';

export interface Scene3ResidualElevationAndInertiaProps {
  /** Local Part 4 timeline time in seconds (`frame / fps`), in [88.20, 131.80]. */
  t: number;
}

const ECOSYSTEM_NODES: ReadonlyArray<{
  name: string;
  tag: string;
  x: number;
  delay: number;
}> = [
  { name: '高德地图', tag: '出行 · POI 底座', x: 150, delay: 109.4 },
  { name: '百度地图', tag: 'BD-09 历史库', x: 573, delay: 110.1 },
  { name: '腾讯地图', tag: '社交位置服务', x: 996, delay: 110.8 },
  { name: '物流 LBS 系统', tag: '轨迹 · 配送网', x: 1419, delay: 111.5 },
];

export const Scene3ResidualElevationAndInertia: React.FC<
  Scene3ResidualElevationAndInertiaProps
> = ({ t }) => {
  const { fps } = useVideoConfig();

  // ---------------------------------------------------------------------------
  // 1. Manim 2: Residual & 3D Elevation Encryption (88.20s – 105.80s)
  // ---------------------------------------------------------------------------
  const manimStartFrame = Math.round(PART4_CONFIG.manimElevationStartSec * fps);
  const manimDurationFrames = Math.ceil(
    PART4_CONFIG.manimElevationDurationSec * fps
  );
  const manimOpacity = fadeInOut(
    t,
    88.20,
    88.85,
    105.15,
    105.90,
    easeInOutCubic
  );

  const residualLeftOpacity = fadeInOut(
    t,
    88.45,
    89.10,
    97.60,
    98.25,
    easeInOutCubic
  );
  const residualRightOpacity = fadeInOut(
    t,
    90.60,
    91.30,
    97.60,
    98.25,
    easeInOutCubic
  );
  const elevLeftOpacity = fadeInOut(
    t,
    98.25,
    98.95,
    105.05,
    105.75,
    easeInOutCubic
  );
  const elevRightOpacity = fadeInOut(
    t,
    99.30,
    100.05,
    105.05,
    105.75,
    easeInOutCubic
  );

  // ---------------------------------------------------------------------------
  // 2. 20-Year Path Dependency & Migration Shockwave (105.80s – 131.80s)
  // ---------------------------------------------------------------------------
  const inertiaOpacity = fadeInOut(
    t,
    105.75,
    106.50,
    131.15,
    131.80,
    easeInOutCubic
  );
  const timelineFill = progress(t, 108.40, 113.20, easeInOutCubic);
  const dataCountReveal = progress(t, 112.20, 113.60, easeOutCubic);

  // Shockwave triggered by "废除火星坐标 → 切回 CGCS2000" (119.50s – 131.00s)
  const triggerReveal = progress(t, 119.60, 121.20, easeOutCubic);
  const wave1 = progress(t, 121.60, 126.20, easeOutCubic);
  const wave2 = progress(t, 123.00, 127.60, easeOutCubic);
  const wave3 = progress(t, 124.40, 129.00, easeOutCubic);
  const migrationVerdictOpacity = progress(t, 123.80, 125.10, easeOutCubic);
  const shockActive = progress(t, 122.00, 124.00, easeOutCubic);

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
      {/* ------------------------------------------------------------------- */}
      {/* 1. Manim 3D Residual & Elevation Encryption (88.20s – 105.90s)      */}
      {/* ------------------------------------------------------------------- */}
      {t < 106.0 && manimOpacity > 0.005 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: manimOpacity,
              mixBlendMode: 'multiply',
              pointerEvents: 'none',
            }}
          >
            <Sequence
              from={manimStartFrame}
              durationInFrames={manimDurationFrames}
            >
              <AbsoluteFill
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {hasPublicFile(PART4_CONFIG.manimElevationClip) && (
                  <OffthreadVideo
                    src={staticFile(PART4_CONFIG.manimElevationClip)}
                    muted
                    style={{
                      width: DESIGN_WIDTH,
                      height: DESIGN_HEIGHT,
                      objectFit: 'contain',
                      filter: 'url(#manim-paper-key)',
                    }}
                  />
                )}
              </AbsoluteFill>
            </Sequence>
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: manimOpacity,
              pointerEvents: 'none',
            }}
          >
            {/* 88.2–98.2s: Residual comparison overlays */}
            {residualLeftOpacity > 0.01 && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    top: 52,
                    left: 72,
                    opacity: residualLeftOpacity,
                    padding: '12px 26px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(247, 243, 235, 0.94)',
                    border: `2px solid ${COLORS.amber}`,
                    fontSize: 34,
                    color: COLORS.ink,
                  }}
                >
                  开源近似 ≠ 彻底破解
                </div>
                <div
                  style={{
                    position: 'absolute',
                    top: 130,
                    left: 72,
                    opacity: residualLeftOpacity,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '10px 22px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(247, 243, 235, 0.92)',
                    border: '1.5px solid rgba(31, 36, 33, 0.16)',
                    fontSize: 30,
                    color: COLORS.inkMuted,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: COLORS.slateBlue,
                      }}
                    />
                    官方表面
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: COLORS.amber,
                      }}
                    />
                    开源拟合
                  </span>
                </div>
              </>
            )}

            {residualRightOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  right: 72,
                  opacity: residualRightOpacity,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                各地区仍存在残差
              </div>
            )}

            {/* 98.2–105.8s: 3D Elevation encryption overlays */}
            {elevLeftOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  left: 72,
                  opacity: elevLeftOpacity,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                官方三维高程加密
              </div>
            )}

            {elevRightOpacity > 0.01 && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    top: 52,
                    right: 72,
                    opacity: elevRightOpacity,
                    padding: '10px 26px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(247, 243, 235, 0.94)',
                    border: `2px solid ${COLORS.slateBlue}`,
                    fontSize: 32,
                    color: COLORS.ink,
                  }}
                >
                  <MathTex math="(x, y, z) \mapsto (x', y', z + \Delta z)" />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    top: 132,
                    right: 72,
                    opacity: elevRightOpacity,
                    padding: '10px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(247, 243, 235, 0.94)',
                    border: `2px solid ${COLORS.brickRed}`,
                    fontSize: 30,
                    color: COLORS.brickRed,
                  }}
                >
                  逆向估计难度更高
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 2. 20-Year Path Dependency & CGCS2000 Shockwave (105.75s – 131.80s) */}
      {/* ------------------------------------------------------------------- */}
      {inertiaOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: inertiaOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Header */}
          <div
            style={{
              position: 'absolute',
              top: 50,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 46,
              color: COLORS.ink,
            }}
          >
            现实阻力：历史数据的路径依赖
          </div>

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {/* 20-Year Timeline Bar (2002 -> 2026) */}
            <line
              x1={230}
              y1={178}
              x2={1690}
              y2={178}
              stroke="rgba(31, 36, 33, 0.16)"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <line
              x1={230}
              y1={178}
              x2={230 + 1460 * timelineFill}
              y2={178}
              stroke={COLORS.amber}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <circle cx={230} cy={178} r={10} fill={COLORS.slateBlue} />
            <circle
              cx={1690}
              cy={178}
              r={10}
              fill={timelineFill > 0.9 ? COLORS.amber : 'rgba(31,36,33,0.22)'}
            />

            {/* Concentric CGCS2000 Migration Shockwave Rings */}
            {[wave1, wave2, wave3].map((w, idx) => {
              if (w <= 0.01 || w >= 0.99) return null;
              const r = interp(w, 0, 1, 80, 860);
              const op = (1 - w) * 0.55;
              return (
                <circle
                  key={`sw-${idx}`}
                  cx={960}
                  cy={650}
                  r={r}
                  fill="none"
                  stroke={COLORS.brickRed}
                  strokeWidth={3.5}
                  opacity={op}
                />
              );
            })}
          </svg>

          {/* Timeline Year Labels */}
          <div
            style={{
              position: 'absolute',
              left: 165,
              top: 122,
              fontSize: 30,
              color: COLORS.slateBlue,
            }}
          >
            2002 · 算法推出
          </div>
          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 122,
              transform: 'translateX(-50%)',
              fontSize: 30,
              color: COLORS.amber,
            }}
          >
            20 余年持续累积沉淀
          </div>
          <div
            style={{
              position: 'absolute',
              right: 165,
              top: 122,
              fontSize: 30,
              color: COLORS.ink,
            }}
          >
            2026
          </div>

          {/* 4 Major Ecosystem Database Nodes */}
          {ECOSYSTEM_NODES.map((node) => {
            const nodeReveal = progress(
              t,
              node.delay,
              node.delay + 0.7,
              easeOutCubic
            );
            return (
              <div
                key={node.name}
                style={{
                  position: 'absolute',
                  left: node.x,
                  top: 252,
                  width: 350,
                  height: 196,
                  opacity: nodeReveal,
                  transform: `translateY(${(1 - nodeReveal) * 16}px)`,
                  borderRadius: 16,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2.5px solid ${shockActive > 0.3 ? COLORS.brickRed : COLORS.amber}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  padding: '20px 24px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: 34, color: COLORS.ink }}>
                  {node.name}
                </div>
                {/* Database stack bars */}
                <div
                  style={{
                    width: '86%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {[0, 1, 2].map((bar) => (
                    <div
                      key={bar}
                      style={{
                        height: 10,
                        borderRadius: 5,
                        backgroundColor:
                          shockActive > 0.3
                            ? 'rgba(184, 74, 57, 0.25)'
                            : 'rgba(197, 139, 42, 0.28)',
                        border: `1px solid ${shockActive > 0.3 ? COLORS.brickRed : COLORS.amber}`,
                      }}
                    />
                  ))}
                </div>
                <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
                  {node.tag}
                </div>
              </div>
            );
          })}

          {/* Cumulative Data Scale Banner */}
          {dataCountReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 492,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: dataCountReveal,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  gap: 18,
                  padding: '14px 40px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(250, 246, 238, 0.96)',
                  border: `2px solid ${COLORS.amber}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.07)',
                }}
              >
                <span style={{ fontSize: 48, color: COLORS.brickRed }}>
                  数以千亿计
                </span>
                <span style={{ fontSize: 32, color: COLORS.ink }}>
                  火星 / 百度坐标历史数据
                </span>
              </div>
            </div>
          )}

          {/* Switch Trigger & Migration Cost Verdict */}
          {triggerReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 618,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: triggerReveal,
              }}
            >
              <div
                style={{
                  padding: '12px 34px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(184, 74, 57, 0.10)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 32,
                  color: COLORS.brickRed,
                }}
              >
                若突然废除加密 → 切回 CGCS2000
              </div>
            </div>
          )}

          {migrationVerdictOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 726,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: migrationVerdictOpacity,
              }}
            >
              <div
                style={{
                  padding: '16px 42px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(247, 243, 235, 0.97)',
                  border: `2.5px solid ${COLORS.brickRed}`,
                  boxShadow: '0 10px 28px rgba(184, 74, 57, 0.14)',
                  fontSize: 36,
                  color: COLORS.ink,
                }}
              >
                全行业位置服务面临
                <span style={{ color: COLORS.brickRed }}>巨大数据迁移成本</span>
              </div>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
