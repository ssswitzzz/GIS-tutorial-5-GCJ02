import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene4DualTrackAndBalanceProps {
  /** Local Part 4 timeline time in seconds (`frame / fps`), in [131.80, 159.30]. */
  t: number;
}

const PILOT_CITIES: readonly string[] = [
  '北京',
  '上海',
  '广州',
  '深圳',
  '杭州',
  '重庆',
];

export const Scene4DualTrackAndBalance: React.FC<
  Scene4DualTrackAndBalanceProps
> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 1. Dual-Track Reality (131.80s – 145.00s)
  // ---------------------------------------------------------------------------
  const dualOpacity = fadeInOut(
    t,
    131.80,
    132.45,
    144.45,
    145.25,
    easeInOutCubic
  );
  const leftTrackReveal = progress(t, 132.40, 134.00, easeOutCubic);
  const leftDetailReveal = progress(t, 135.80, 137.40, easeOutCubic);
  const rightTrackReveal = progress(t, 139.20, 140.80, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Pilot Cities & Editorial Balance Scale (145.00s – 159.30s)
  // ---------------------------------------------------------------------------
  const scaleSceneOpacity = fadeInOut(
    t,
    144.85,
    145.65,
    158.75,
    159.30,
    easeInOutCubic
  );
  const policyStripReveal = progress(t, 145.40, 146.70, easeOutCubic);
  const scaleReveal = progress(t, 148.60, 150.20, easeOutCubic);

  // Damped smooth leveling into 0 deg equilibrium by 157.3s
  const scaleTiltDeg = (() => {
    if (t < 150.0) return -10;
    if (t < 153.2) return interp(t, 150.0, 153.2, -10, 4.5, easeInOutCubic);
    if (t < 155.6) return interp(t, 153.2, 155.6, 4.5, -1.6, easeInOutCubic);
    if (t < 157.3) return interp(t, 155.6, 157.3, -1.6, 0, easeInOutCubic);
    return 0;
  })();

  const balanceBadgeReveal = progress(t, 156.20, 157.35, easeOutCubic);

  const pivotX = 960;
  const pivotY = 565;
  const beamHalf = 365;
  const tiltRad = (scaleTiltDeg * Math.PI) / 180;
  const leftHookX = pivotX - beamHalf * Math.cos(tiltRad);
  const leftHookY = pivotY - beamHalf * Math.sin(tiltRad);
  const rightHookX = pivotX + beamHalf * Math.cos(tiltRad);
  const rightHookY = pivotY + beamHalf * Math.sin(tiltRad);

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
      {/* 1. Dual-Track Reality: CGCS2000 vs GCJ-02 (131.80s – 145.25s)       */}
      {/* ------------------------------------------------------------------- */}
      {dualOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: dualOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 62,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 48,
              color: COLORS.ink,
            }}
          >
            双轨并行：专业领域并未被卡死
          </div>

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <line
              x1={960}
              y1={170}
              x2={960}
              y2={840}
              stroke={COLORS.hairline}
              strokeWidth={2}
            />
          </svg>

          {/* Left Track: Professional Internal Systems -> CGCS2000 */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 185,
              width: 780,
              height: 645,
              opacity: leftTrackReveal,
              transform: `translateY(${(1 - leftTrackReveal) * 18}px)`,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.95)',
              border: `2.5px solid ${COLORS.slateBlue}`,
              boxShadow: '0 12px 32px rgba(31, 36, 33, 0.07)',
              padding: '38px 44px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                padding: '10px 28px',
                borderRadius: 999,
                backgroundColor: 'rgba(78, 101, 122, 0.12)',
                border: `1.5px solid ${COLORS.slateBlue}`,
                fontSize: 34,
                color: COLORS.slateBlue,
              }}
            >
              专业内部系统
            </div>

            <div
              style={{
                fontSize: 34,
                color: COLORS.ink,
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              自然资源管理 · 国土规划 · 测绘工程
            </div>

            <div
              style={{
                width: '100%',
                padding: '28px 32px',
                borderRadius: 16,
                backgroundColor: '#FAF6EE',
                border: `2px solid ${COLORS.slateBlue}`,
                textAlign: 'center',
                opacity: leftDetailReveal,
              }}
            >
              <div style={{ fontSize: 48, color: COLORS.slateBlue }}>
                高精度 CGCS2000
              </div>
              <div
                style={{
                  fontSize: 30,
                  color: COLORS.sage,
                  marginTop: 12,
                }}
              >
                不走火星坐标系 · 真实精准空间基准
              </div>
            </div>

            <div
              style={{
                fontSize: 30,
                color: COLORS.inkMuted,
                opacity: leftDetailReveal,
              }}
            >
              满足国家基础测绘与工程高精度需求
            </div>
          </div>

          {/* Right Track: Public Internet Maps -> GCJ-02 / BD-09 */}
          <div
            style={{
              position: 'absolute',
              right: 110,
              top: 185,
              width: 780,
              height: 645,
              opacity: rightTrackReveal,
              transform: `translateY(${(1 - rightTrackReveal) * 18}px)`,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.95)',
              border: `2.5px solid ${COLORS.amber}`,
              boxShadow: '0 12px 32px rgba(31, 36, 33, 0.07)',
              padding: '38px 44px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                padding: '10px 28px',
                borderRadius: 999,
                backgroundColor: 'rgba(197, 139, 42, 0.12)',
                border: `1.5px solid ${COLORS.amber}`,
                fontSize: 34,
                color: COLORS.amber,
              }}
            >
              公众互联网服务
            </div>

            <div
              style={{
                fontSize: 34,
                color: COLORS.ink,
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              公开地图 · 日常出行 · 生活服务
            </div>

            <div
              style={{
                width: '100%',
                padding: '28px 32px',
                borderRadius: 16,
                backgroundColor: '#FAF6EE',
                border: `2px solid ${COLORS.amber}`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 48, color: COLORS.brickRed }}>
                GCJ-02 / BD-09
              </div>
              <div
                style={{
                  fontSize: 30,
                  color: COLORS.inkMuted,
                  marginTop: 12,
                }}
              >
                加密脱敏展示 · 局部平滑保拓扑
              </div>
            </div>

            <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
              兼顾公开地图合规与大众导航体验
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 2. Pilot Cities & Equilibrium Balance Scale (144.85s – 159.30s)     */}
      {/* ------------------------------------------------------------------- */}
      {scaleSceneOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: scaleSceneOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 50,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 44,
              color: COLORS.ink,
            }}
          >
            探索地理信息安全与产业效率的平衡点
          </div>

          {/* Pilot Cities Card */}
          <div
            style={{
              position: 'absolute',
              left: 190,
              top: 132,
              width: 1540,
              opacity: policyStripReveal,
              padding: '22px 34px',
              borderRadius: 18,
              backgroundColor: 'rgba(250, 246, 238, 0.96)',
              border: `2px solid rgba(78, 101, 122, 0.35)`,
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.07)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                flexWrap: 'nowrap',
              }}
            >
              <span style={{ fontSize: 30, color: COLORS.inkMuted }}>
                自然资源部高精度地图应用试点城市（来源：自然资源部试点通知）
              </span>
              <span
                style={{
                  padding: '4px 18px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(94, 122, 107, 0.14)',
                  border: `1.5px solid ${COLORS.sage}`,
                  fontSize: 30,
                  color: COLORS.sage,
                  whiteSpace: 'nowrap',
                }}
              >
                自动驾驶 · 低空经济 · 优化审图流程
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              {PILOT_CITIES.map((city, i) => {
                const cReveal = progress(
                  t,
                  147.20 + i * 0.35,
                  147.90 + i * 0.35,
                  easeOutCubic
                );
                return (
                  <div
                    key={city}
                    style={{
                      opacity: cReveal,
                      transform: `translateY(${(1 - cReveal) * 10}px)`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 28px',
                      borderRadius: 12,
                      backgroundColor: COLORS.paper,
                      border: `2px solid ${COLORS.slateBlue}`,
                      fontSize: 34,
                      color: COLORS.ink,
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: COLORS.sage,
                      }}
                    />
                    {city}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Architectural Editorial Balance Scale */}
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {scaleReveal > 0.01 && (
              <g opacity={scaleReveal}>
                {/* Base pedestal & column */}
                <line
                  x1={pivotX - 180}
                  y1={865}
                  x2={pivotX + 180}
                  y2={865}
                  stroke={COLORS.ink}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <line
                  x1={pivotX}
                  y1={865}
                  x2={pivotX}
                  y2={pivotY}
                  stroke={COLORS.ink}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${pivotX},${pivotY - 18} ${pivotX - 24},${pivotY + 26} ${pivotX + 24},${pivotY + 26}`}
                  fill={COLORS.paper}
                  stroke={COLORS.ink}
                  strokeWidth={3.5}
                />

                {/* Tilting balance beam */}
                <line
                  x1={leftHookX}
                  y1={leftHookY}
                  x2={rightHookX}
                  y2={rightHookY}
                  stroke={COLORS.ink}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <circle cx={pivotX} cy={pivotY} r={10} fill={COLORS.sage} />

                {/* Left Pan Suspension & Tray */}
                <line
                  x1={leftHookX}
                  y1={leftHookY}
                  x2={leftHookX - 105}
                  y2={leftHookY + 135}
                  stroke={COLORS.slateBlue}
                  strokeWidth={2.5}
                />
                <line
                  x1={leftHookX}
                  y1={leftHookY}
                  x2={leftHookX + 105}
                  y2={leftHookY + 135}
                  stroke={COLORS.slateBlue}
                  strokeWidth={2.5}
                />
                <circle cx={leftHookX} cy={leftHookY} r={7} fill={COLORS.slateBlue} />
                <path
                  d={`M ${leftHookX - 125} ${leftHookY + 135} Q ${leftHookX} ${leftHookY + 175} ${leftHookX + 125} ${leftHookY + 135}`}
                  fill="rgba(78, 101, 122, 0.14)"
                  stroke={COLORS.slateBlue}
                  strokeWidth={3.5}
                />

                {/* Right Pan Suspension & Tray */}
                <line
                  x1={rightHookX}
                  y1={rightHookY}
                  x2={rightHookX - 105}
                  y2={rightHookY + 135}
                  stroke={COLORS.amber}
                  strokeWidth={2.5}
                />
                <line
                  x1={rightHookX}
                  y1={rightHookY}
                  x2={rightHookX + 105}
                  y2={rightHookY + 135}
                  stroke={COLORS.amber}
                  strokeWidth={2.5}
                />
                <circle cx={rightHookX} cy={rightHookY} r={7} fill={COLORS.amber} />
                <path
                  d={`M ${rightHookX - 125} ${rightHookY + 135} Q ${rightHookX} ${rightHookY + 175} ${rightHookX + 125} ${rightHookY + 135}`}
                  fill="rgba(197, 139, 42, 0.14)"
                  stroke={COLORS.amber}
                  strokeWidth={3.5}
                />
              </g>
            )}
          </svg>

          {/* Left Pan Label: 地理信息安全 */}
          {scaleReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: leftHookX,
                top: leftHookY + 88,
                transform: 'translate(-50%, -50%)',
                opacity: scaleReveal,
                padding: '12px 28px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2.5px solid ${COLORS.slateBlue}`,
                fontSize: 36,
                color: COLORS.slateBlue,
                whiteSpace: 'nowrap',
              }}
            >
              地理信息安全
            </div>
          )}

          {/* Right Pan Label: 产业发展效率 */}
          {scaleReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: rightHookX,
                top: rightHookY + 88,
                transform: 'translate(-50%, -50%)',
                opacity: scaleReveal,
                padding: '12px 28px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2.5px solid ${COLORS.amber}`,
                fontSize: 36,
                color: COLORS.ink,
                whiteSpace: 'nowrap',
              }}
            >
              产业发展效率
            </div>
          )}

          {/* Equilibrium Center Pill */}
          {balanceBadgeReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: pivotX,
                top: pivotY - 72,
                transform: 'translate(-50%, -50%)',
                opacity: balanceBadgeReveal,
                padding: '8px 26px',
                borderRadius: 999,
                backgroundColor: 'rgba(94, 122, 107, 0.14)',
                border: `2px solid ${COLORS.sage}`,
                fontSize: 32,
                color: COLORS.sage,
                whiteSpace: 'nowrap',
              }}
            >
              动态平衡
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
