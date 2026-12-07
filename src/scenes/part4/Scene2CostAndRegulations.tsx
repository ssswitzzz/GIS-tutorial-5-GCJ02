import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene2CostAndRegulationsProps {
  /** Local Part 4 time in seconds (`frame / fps`), in [51.6, 88.2]. */
  t: number;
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

export const Scene2CostAndRegulations: React.FC<
  Scene2CostAndRegulationsProps
> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 1. Retention Inquiry (51.60s - 66.80s)
  // ---------------------------------------------------------------------------
  const inquiryOpacity = fadeInOut(
    t,
    51.6,
    52.3,
    66.1,
    66.85,
    easeInOutCubic
  );
  const leftInquiryX = interp(t, 52.0, 52.9, -28, 0, easeOutCubic);
  const qBadgeOpacity = fadeInOut(
    t,
    54.2,
    55.0,
    66.1,
    66.85,
    easeInOutCubic
  );
  const rightInquiryOpacity = fadeInOut(
    t,
    55.2,
    56.0,
    66.1,
    66.85,
    easeInOutCubic
  );
  const rightInquiryX = interp(t, 55.2, 56.1, 28, 0, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Engineering Conversion Friction Diagram (66.80s - 78.80s)
  // ---------------------------------------------------------------------------
  const frictionOpacity = fadeInOut(
    t,
    66.8,
    67.5,
    78.15,
    78.85,
    easeInOutCubic
  );
  const conduitP = progress(t, 68.4, 70.0, easeOutCubic);
  const outConduitP = progress(t, 70.5, 71.9, easeOutCubic);
  const packetPhase1 = ((t - 68.5) * 0.52) % 1;
  const packetPhase2 = ((t - 68.5) * 0.52 + 0.5) % 1;
  const hubSpinDeg = (t - 67.0) * 34;

  // ---------------------------------------------------------------------------
  // 3. Autonomous Driving, Low-Altitude Drones & Official Citations (78.80s - 88.20s)
  // ---------------------------------------------------------------------------
  const regOpacity = fadeInOut(
    t,
    78.8,
    79.5,
    87.55,
    88.18,
    easeInOutCubic
  );
  const cite1Opacity = fadeInOut(
    t,
    79.6,
    80.4,
    87.55,
    88.18,
    easeInOutCubic
  );
  const cite2Opacity = fadeInOut(
    t,
    80.6,
    81.4,
    87.55,
    88.18,
    easeInOutCubic
  );
  const gateArrowP = progress(t, 79.4, 80.8, easeOutCubic);

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* =================================================================== */}
      {/* 1. Retention Inquiry (51.60s - 66.80s)                              */}
      {/* =================================================================== */}
      {inquiryOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: inquiryOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 66,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                padding: '10px 30px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.95)',
                border: `1.5px solid ${COLORS.amber}`,
                boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                fontSize: 34,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
              }}
            >
              开源近似公式已有 · 为何仍保留 GCJ-02？
            </div>
          </div>

          {/* Left Card: Open-source formula */}
          <div
            style={{
              position: 'absolute',
              left: 175,
              top: 280,
              width: 650,
              height: 410,
              borderRadius: 22,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2px solid ${COLORS.slateBlue}`,
              boxShadow: '0 14px 36px rgba(31, 36, 33, 0.09)',
              transform: `translateX(${leftInquiryX}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 28,
              padding: '28px 32px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                padding: '4px 18px',
                borderRadius: 999,
                backgroundColor: 'rgba(78, 101, 122, 0.12)',
                fontSize: 30,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.slateBlue,
              }}
            >
              十余年前已公开
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
                textAlign: 'center',
              }}
            >
              开源近似转换公式
            </div>
            <div
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                backgroundColor: '#EFE9DB',
                fontSize: 30,
                color: COLORS.slateBlue,
                whiteSpace: 'nowrap',
              }}
            >
              <MathTex math="(\lambda, \varphi)_{\text{WGS}} \leftrightarrow (\lambda', \varphi')_{\text{GCJ}}" />
            </div>
          </div>

          {/* Center Question Badge */}
          {qBadgeOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 960,
                top: 485,
                transform: 'translate(-50%, -50%)',
                width: 96,
                height: 96,
                borderRadius: '50%',
                backgroundColor: COLORS.brickRed,
                color: COLORS.paper,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 56,
                lineHeight: 1,
                fontWeight: TYPOGRAPHY.defaultWeight,
                boxShadow: '0 12px 28px rgba(184, 74, 57, 0.28)',
                opacity: qBadgeOpacity,
                zIndex: 2,
              }}
            >
              <span style={{ lineHeight: 1, display: 'block', transform: 'translateY(-1px)' }}>?</span>
            </div>
          )}

          {/* Right Card: Retention Meaning */}
          {rightInquiryOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 1095,
                top: 280,
                width: 650,
                height: 410,
                borderRadius: 22,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${COLORS.brickRed}`,
                boxShadow: '0 14px 36px rgba(31, 36, 33, 0.09)',
                opacity: rightInquiryOpacity,
                transform: `translateX(${rightInquiryX}px)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 28,
                padding: '28px 32px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  padding: '4px 18px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(184, 74, 57, 0.12)',
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                }}
              >
                现实争议
              </div>
              <div
                style={{
                  fontSize: 40,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                  textAlign: 'center',
                }}
              >
                继续保留还有意义吗？
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                  textAlign: 'center',
                }}
              >
                是否增加开发者与行业处理难度
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. Engineering Coordinate Conversion Friction (66.80s - 78.80s)     */}
      {/* =================================================================== */}
      {frictionOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: frictionOpacity,
            pointerEvents: 'none',
          }}
        >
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
                padding: '10px 30px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.95)',
                border: `1.5px solid ${COLORS.amber}`,
                boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                fontSize: 34,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
              }}
            >
              确实增加了不小的工程成本与开发负担
            </div>
          </div>

          {/* Left Multi-source Coordinate Cards */}
          {[
            {
              top: 215,
              title: 'WGS-84',
              sub: 'GPS 设备 · 卫星影像',
              color: COLORS.slateBlue,
            },
            {
              top: 415,
              title: 'GCJ-02',
              sub: '高德 · 腾讯 · 审图底图',
              color: COLORS.amber,
            },
            {
              top: 615,
              title: 'BD-09',
              sub: '百度地图坐标体系',
              color: COLORS.brickRed,
            },
          ].map((src) => (
            <div
              key={src.title}
              style={{
                position: 'absolute',
                left: 110,
                top: src.top,
                width: 410,
                height: 150,
                borderRadius: 18,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${src.color}`,
                boxShadow: '0 10px 26px rgba(31, 36, 33, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontSize: 36,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: src.color,
                }}
              >
                {src.title}
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                }}
              >
                {src.sub}
              </div>
            </div>
          ))}

          {/* Conversion Arrows & Flowing Packets */}
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {[
              { y: 290, targetY: 430, color: COLORS.slateBlue },
              { y: 490, targetY: 490, color: COLORS.amber },
              { y: 690, targetY: 550, color: COLORS.brickRed },
            ].map((line, i) => {
              const x1 = 524;
              const x2 = 524 + 170 * conduitP;
              const y2 = line.y + (line.targetY - line.y) * conduitP;
              const p1x = 524 + 165 * packetPhase1;
              const p1y = line.y + (line.targetY - line.y) * packetPhase1;
              const p2x = 524 + 165 * packetPhase2;
              const p2y = line.y + (line.targetY - line.y) * packetPhase2;
              return (
                <g key={i}>
                  <line
                    x1={x1}
                    y1={line.y}
                    x2={x2}
                    y2={y2}
                    stroke={line.color}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                  {conduitP > 0.8 && (
                    <polygon
                      points={drawArrowHead(x1, line.y, 694, line.targetY, 13)}
                      fill={line.color}
                    />
                  )}
                  {conduitP > 0.9 && (
                    <>
                      <circle
                        cx={p1x}
                        cy={p1y}
                        r={7}
                        fill={line.color}
                        opacity={Math.sin(packetPhase1 * Math.PI)}
                      />
                      <circle
                        cx={p2x}
                        cy={p2y}
                        r={7}
                        fill={line.color}
                        opacity={Math.sin(packetPhase2 * Math.PI)}
                      />
                    </>
                  )}
                </g>
              );
            })}

            {/* Output Conduit */}
            {outConduitP > 0.01 && (
              <g>
                <line
                  x1={1224}
                  y1={490}
                  x2={1224 + 160 * outConduitP}
                  y2={490}
                  stroke={COLORS.brickRed}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                {outConduitP > 0.85 && (
                  <polygon
                    points={drawArrowHead(1224, 490, 1388, 490, 14)}
                    fill={COLORS.brickRed}
                  />
                )}
              </g>
            )}
          </svg>

          {/* Center Processing Hub: GIS 学生 · 工程师 */}
          <div
            style={{
              position: 'absolute',
              left: 700,
              top: 295,
              width: 520,
              height: 390,
              borderRadius: 24,
              backgroundColor: 'rgba(247, 243, 235, 0.98)',
              border: `2.5px solid ${COLORS.ink}`,
              boxShadow: '0 16px 40px rgba(31, 36, 33, 0.11)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '28px 26px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontSize: 36,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.ink,
              }}
            >
              GIS 学生 · 开发工程师
            </div>

            {/* Rotating Conversion Cycle Ring */}
            <svg width={150} height={150} viewBox="0 0 150 150">
              <g transform={`rotate(${hubSpinDeg}, 75, 75)`}>
                <circle
                  cx={75}
                  cy={75}
                  r={54}
                  fill="none"
                  stroke={COLORS.amber}
                  strokeWidth={6}
                  strokeDasharray="82 28"
                  strokeLinecap="round"
                />
                <circle
                  cx={75}
                  cy={75}
                  r={38}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={4.5}
                  strokeDasharray="54 26"
                  strokeLinecap="round"
                />
              </g>
              <text
                x={75}
                y={84}
                textAnchor="middle"
                fontSize={26}
                fontWeight={600}
                fill={COLORS.brickRed}
              >
                ⇄
              </text>
            </svg>

            <div
              style={{
                fontSize: 32,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.brickRed,
              }}
            >
              反复纠偏与坐标系转换
            </div>
          </div>

          {/* Right Outcome Cards */}
          {[
            { top: 320, title: '多源数据对齐耗时', sub: '叠加前必须统一基准' },
            { top: 515, title: '接口混用极易错位', sub: '持续耗费研发人力' },
          ].map((out) => (
            <div
              key={out.title}
              style={{
                position: 'absolute',
                left: 1390,
                top: out.top,
                width: 420,
                height: 155,
                borderRadius: 18,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${COLORS.brickRed}`,
                boxShadow: '0 10px 26px rgba(31, 36, 33, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '16px 20px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                }}
              >
                {out.title}
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                }}
              >
                {out.sub}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. Autonomous Driving, Drones & Official Citations (78.80s - 88.20s)*/}
      {/* =================================================================== */}
      {regOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: regOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 46,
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
                border: `1.5px solid ${COLORS.brickRed}`,
                boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                fontSize: 34,
                fontWeight: TYPOGRAPHY.defaultWeight,
                color: COLORS.brickRed,
              }}
            >
              高精度领域面临更高的加密与审图合规门槛
            </div>
          </div>

          {/* Left Column: High-precision demands */}
          <div
            style={{
              position: 'absolute',
              left: 85,
              top: 175,
              width: 635,
              height: 310,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2px solid ${COLORS.slateBlue}`,
              boxShadow: '0 12px 30px rgba(31, 36, 33, 0.08)',
              padding: '26px 32px',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 28,
            }}
          >
            {/* Minimalist autonomous car + sensor cone SVG */}
            <svg width={120} height={120} viewBox="0 0 120 120">
              <path
                d="M 60 64 L 20 16 A 56 56 0 0 1 100 16 Z"
                fill="rgba(78, 101, 122, 0.16)"
              />
              <rect
                x={38}
                y={48}
                width={44}
                height={56}
                rx={12}
                fill={COLORS.paper}
                stroke={COLORS.slateBlue}
                strokeWidth={3.5}
              />
              <rect
                x={46}
                y={58}
                width={28}
                height={18}
                rx={4}
                fill={COLORS.slateBlue}
                opacity={0.3}
              />
              <circle cx={60} cy={48} r={6} fill={COLORS.brickRed} />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                自动驾驶 · 高精地图
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                }}
              >
                厘米级轨迹 · 点云与道路拓扑
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 85,
              top: 525,
              width: 635,
              height: 310,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2px solid ${COLORS.sage}`,
              boxShadow: '0 12px 30px rgba(31, 36, 33, 0.08)',
              padding: '26px 32px',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 28,
            }}
          >
            {/* Minimalist quadcopter drone SVG */}
            <svg width={120} height={120} viewBox="0 0 120 120">
              <line
                x1={28}
                y1={28}
                x2={92}
                y2={92}
                stroke={COLORS.sage}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <line
                x1={92}
                y1={28}
                x2={28}
                y2={92}
                stroke={COLORS.sage}
                strokeWidth={4}
                strokeLinecap="round"
              />
              {[
                [28, 28],
                [92, 28],
                [28, 92],
                [92, 92],
              ].map(([rx, ry], idx) => (
                <circle
                  key={idx}
                  cx={rx}
                  cy={ry}
                  r={16}
                  fill="rgba(94, 122, 107, 0.14)"
                  stroke={COLORS.sage}
                  strokeWidth={2.5}
                />
              ))}
              <rect
                x={48}
                y={48}
                width={24}
                height={24}
                rx={6}
                fill={COLORS.sage}
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                低空无人机 · 三维航测
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                }}
              >
                低空空域坐标 · 实景三维采集
              </div>
            </div>
          </div>

          {/* Center Compliance Gate Bar & Arrows */}
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {/* Gate vertical bar */}
            <line
              x1={805}
              y1={185}
              x2={805}
              y2={825}
              stroke={COLORS.brickRed}
              strokeWidth={4}
              strokeDasharray="12 8"
            />
            {[330, 680].map((gy, idx) => (
              <g key={idx}>
                <line
                  x1={725}
                  y1={gy}
                  x2={725 + 150 * gateArrowP}
                  y2={gy}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.6}
                />
                {gateArrowP > 0.8 && (
                  <polygon
                    points={drawArrowHead(725, gy, 882, gy, 13)}
                    fill={COLORS.brickRed}
                  />
                )}
              </g>
            ))}
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 805,
              top: 505,
              transform: 'translate(-50%, -50%)',
              padding: '8px 16px',
              borderRadius: 10,
              backgroundColor: COLORS.brickRed,
              color: COLORS.paper,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              whiteSpace: 'nowrap',
              boxShadow: '0 8px 20px rgba(184, 74, 57, 0.25)',
            }}
          >
            加密 · 审图门槛
          </div>

          {/* Right Column: Verified Official Policy & Standard Citations */}
          {cite1Opacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 890,
                top: 175,
                width: 945,
                height: 310,
                borderRadius: 20,
                backgroundColor: 'rgba(247, 243, 235, 0.97)',
                border: `2px solid ${COLORS.brickRed}`,
                boxShadow: '0 12px 32px rgba(31, 36, 33, 0.10)',
                opacity: cite1Opacity,
                padding: '22px 28px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    padding: '4px 16px',
                    borderRadius: 999,
                    backgroundColor: COLORS.brickRed,
                    color: COLORS.paper,
                    fontSize: 30,
                  }}
                >
                  自然资发〔2024〕139号
                </span>
                <span style={{ fontSize: 30, color: COLORS.inkMuted }}>
                  自然资源部（2024.07）
                </span>
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                《关于加强智能网联汽车有关测绘地理信息安全管理的通知》
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                  lineHeight: 1.4,
                }}
              >
                明确空间坐标、实景影像、点云及道路拓扑属测绘活动，须由测绘资质单位处理并境内存储。
              </div>
            </div>
          )}

          {cite2Opacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 890,
                top: 525,
                width: 945,
                height: 310,
                borderRadius: 20,
                backgroundColor: 'rgba(247, 243, 235, 0.97)',
                border: `2px solid ${COLORS.slateBlue}`,
                boxShadow: '0 12px 32px rgba(31, 36, 33, 0.10)',
                opacity: cite2Opacity,
                padding: '22px 28px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    padding: '4px 16px',
                    borderRadius: 999,
                    backgroundColor: COLORS.slateBlue,
                    color: COLORS.paper,
                    fontSize: 30,
                  }}
                >
                  GB/T 44489-2024
                </span>
                <span style={{ fontSize: 30, color: COLORS.inkMuted }}>
                  国家标准（2025.01 实施）
                </span>
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                }}
              >
                《高级辅助驾驶地图审查要求》
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.inkMuted,
                  lineHeight: 1.4,
                }}
              >
                规范 L2 / L3 级高辅地图空间位置保密处理与送审审查要求。
              </div>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
