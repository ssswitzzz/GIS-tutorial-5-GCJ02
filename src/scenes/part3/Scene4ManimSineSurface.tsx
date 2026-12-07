import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { DESIGN_HEIGHT, DESIGN_WIDTH, PART3_CONFIG } from '../../config/videoConfig';
import { seededVector } from '../../design/gcj02Math';
import { hasPublicFile } from '../../utils/staticAsset';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene4ManimSineSurfaceProps {
  /** Local Part 3 timeline time in seconds (`frame / fps`), in [120.75, 153.20]. */
  t: number;
}

interface CodeLineItem {
  text: string;
  highlightStart?: string;
  highlightEnd?: string;
  termLabel?: string;
  delay: number;
}

const CODE_LINES: readonly CodeLineItem[] = [
  { text: 'def transform(x, y):', delay: 127.95 },
  { text: '    xy, absX = x * y, math.sqrt(abs(x))', delay: 128.25 },
  { text: '    xPi, yPi = x * math.pi, y * math.pi', delay: 128.55 },
  {
    text: '    d = 20.0 * math.sin(6.0 * xPi) + 20.0 * math.sin(2.0 * xPi)',
    highlightStart: 'math.sin(6.0 * xPi)',
    highlightEnd: 'math.sin(2.0 * xPi)',
    delay: 129.0,
  },
  {
    text: '    lat = d + 20.0 * math.sin(yPi) + 40.0 * math.sin(yPi / 3.0)',
    highlightStart: 'math.sin(yPi)',
    highlightEnd: 'math.sin(yPi / 3.0)',
    delay: 129.6,
  },
  {
    text: '    lng = d + 20.0 * math.sin(xPi) + 40.0 * math.sin(xPi / 3.0)',
    highlightStart: 'math.sin(xPi)',
    highlightEnd: 'math.sin(xPi / 3.0)',
    delay: 130.15,
  },
  {
    text: '    lat += 160.0 * math.sin(yPi / 12.0) + 320.0 * math.sin(yPi / 30.0)',
    highlightStart: 'math.sin(yPi / 12.0)',
    highlightEnd: 'math.sin(yPi / 30.0)',
    delay: 130.75,
  },
  {
    text: '    lng += 150.0 * math.sin(xPi / 12.0) + 300.0 * math.sin(xPi / 30.0)',
    highlightStart: 'math.sin(xPi / 12.0)',
    highlightEnd: 'math.sin(xPi / 30.0)',
    delay: 131.3,
  },
  {
    text: '    lat = lat * 2.0 / 3.0 - 100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * xy + 0.2 * absX',
    delay: 131.85,
  },
  {
    text: '    lng = lng * 2.0 / 3.0 + 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * xy + 0.1 * absX',
    delay: 132.15,
  },
  { text: '    return lat, lng', delay: 132.45 },
];

function renderHighlightedLine(
  line: CodeLineItem,
  highlightP: number
): React.ReactNode {
  if (!line.highlightStart || !line.highlightEnd) {
    return line.text;
  }
  const idx1 = line.text.indexOf(line.highlightStart);
  const idx2 = line.text.indexOf(line.highlightEnd);
  if (idx1 < 0 || idx2 < 0) return line.text;

  const p0 = line.text.slice(0, idx1);
  const h1 = line.highlightStart;
  const p1 = line.text.slice(idx1 + h1.length, idx2);
  const h2 = line.highlightEnd;
  const p2 = line.text.slice(idx2 + h2.length);

  const bgAlpha = 0.16 * highlightP;
  const borderAlpha = 0.55 * highlightP;

  const pillStyle: React.CSSProperties = {
    backgroundColor: `rgba(184, 74, 57, ${bgAlpha})`,
    borderBottom: `2.5px solid rgba(184, 74, 57, ${borderAlpha})`,
    color: highlightP > 0.35 ? COLORS.brickRed : COLORS.ink,
    borderRadius: 4,
    padding: '1px 5px',
  };

  return (
    <>
      <span>{p0}</span>
      <span style={pillStyle}>{h1}</span>
      <span>{p1}</span>
      <span style={pillStyle}>{h2}</span>
      <span>{p2}</span>
    </>
  );
}

export const Scene4ManimSineSurface: React.FC<
  Scene4ManimSineSurfaceProps
> = ({ t }) => {
  const { fps } = useVideoConfig();

  // ---------------------------------------------------------------------------
  // 1. Split Inquiry: 大尺度：看不出规律 vs 小尺度：局部很平滑 (120.75s – 127.80s)
  // ---------------------------------------------------------------------------
  const inquiryOpacity = fadeInOut(
    t,
    120.75,
    121.35,
    127.20,
    127.85,
    easeInOutCubic
  );
  const leftCardX = interp(t, 121.10, 122.00, -32, 0, easeOutCubic);
  const rightCardX = interp(t, 124.20, 125.10, 32, 0, easeOutCubic);
  const rightCardFade = progress(t, 124.15, 124.95, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Open-Source Multi-Sine Code Card (127.80s – 136.00s)
  // ---------------------------------------------------------------------------
  const codeOpacity = fadeInOut(
    t,
    127.80,
    128.45,
    135.45,
    136.25,
    easeInOutCubic
  );
  const codeBadgeOpacity = fadeInOut(
    t,
    128.00,
    128.60,
    135.45,
    136.25,
    easeInOutCubic
  );
  const sinTagOpacity = progress(t, 132.20, 133.00, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 3. Manim 3D Sine Superposition Clip (136.00s – 153.20s)
  // ---------------------------------------------------------------------------
  const manimStartFrame = Math.round(PART3_CONFIG.manimStartGlobalSec * fps);
  const manimDurationFrames = Math.ceil(PART3_CONFIG.manimDurationSec * fps);
  const manimOpacity = fadeInOut(
    t,
    135.80,
    136.65,
    152.50,
    153.20,
    easeInOutCubic
  );

  // Clean Source Han Serif CN callouts synced to Manim 3D beats:
  // 0–4.2s (136.0–140.2s): single wave
  // 4.2–9.2s (140.2–145.2s): multi-frequency superposition
  // 9.2–17.2s (145.2–153.2s): macro random-looking vs local smooth orbit
  const callout1Opacity = fadeInOut(
    t,
    136.35,
    137.00,
    139.90,
    140.50,
    easeInOutCubic
  );
  const callout2Opacity = fadeInOut(
    t,
    140.35,
    141.00,
    152.30,
    153.05,
    easeInOutCubic
  );
  const calloutMacroOpacity = fadeInOut(
    t,
    143.00,
    143.75,
    152.30,
    153.05,
    easeInOutCubic
  );
  const calloutLocalOpacity = fadeInOut(
    t,
    148.20,
    149.00,
    152.30,
    153.05,
    easeInOutCubic
  );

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
      {/* 1. Large-scale vs Small-scale Split Inquiry (120.75s – 127.85s)     */}
      {/* ------------------------------------------------------------------- */}
      {inquiryOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: inquiryOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Top Title */}
          <div
            style={{
              position: 'absolute',
              top: 68,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 54,
              color: COLORS.ink,
            }}
          >
            数学上如何同时满足？
          </div>

          {/* Left Card: Large scale random-looking */}
          <div
            style={{
              position: 'absolute',
              left: 140,
              top: 205,
              width: 730,
              height: 580,
              transform: `translateX(${leftCardX}px)`,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.94)',
              border: `2.5px solid ${COLORS.slateBlue}`,
              boxShadow: '0 12px 32px rgba(31, 36, 33, 0.07)',
              padding: '32px 36px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div style={{ fontSize: 40, color: COLORS.slateBlue }}>
              大尺度：看不出规律
            </div>
            <svg width={620} height={370} viewBox="0 0 620 370">
              <rect
                x={10}
                y={10}
                width={600}
                height={350}
                rx={12}
                fill="#FAF6EE"
                stroke="rgba(78, 101, 122, 0.22)"
                strokeWidth={1.5}
              />
              {/* Varying macro offset arrows */}
              {Array.from({ length: 18 }).map((_, i) => {
                const col = i % 6;
                const row = Math.floor(i / 6);
                const cx = 75 + col * 94;
                const cy = 75 + row * 105;
                const vec = seededVector(i, 701);
                const ex = cx + vec.dx * 36;
                const ey = cy + vec.dy * 36;
                return (
                  <g key={`mac-${i}`}>
                    <circle cx={cx} cy={cy} r={4.5} fill={COLORS.slateBlue} />
                    <line
                      x1={cx}
                      y1={cy}
                      x2={ex}
                      y2={ey}
                      stroke={COLORS.brickRed}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                    <circle cx={ex} cy={ey} r={4.5} fill={COLORS.brickRed} />
                  </g>
                );
              })}
            </svg>
            <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
              全国范围偏移方向与大小各异
            </div>
          </div>

          {/* Right Card: Small scale locally smooth */}
          <div
            style={{
              position: 'absolute',
              right: 140,
              top: 205,
              width: 730,
              height: 580,
              opacity: rightCardFade,
              transform: `translateX(${rightCardX}px)`,
              borderRadius: 20,
              backgroundColor: 'rgba(247, 243, 235, 0.94)',
              border: `2.5px solid ${COLORS.sage}`,
              boxShadow: '0 12px 32px rgba(31, 36, 33, 0.07)',
              padding: '32px 36px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div style={{ fontSize: 40, color: COLORS.sage }}>
              小尺度：局部很平滑
            </div>
            <svg width={620} height={370} viewBox="0 0 620 370">
              <rect
                x={10}
                y={10}
                width={600}
                height={350}
                rx={12}
                fill="#FAF6EE"
                stroke="rgba(94, 122, 107, 0.24)"
                strokeWidth={1.5}
              />
              {/* Coherent smooth local grid & parallel vectors */}
              {[100, 200, 300, 400, 500].map((gx) => (
                <path
                  key={`sgx-${gx}`}
                  d={`M ${gx} 40 Q ${gx + 14} 185 ${gx + 6} 330`}
                  fill="none"
                  stroke={COLORS.sage}
                  strokeWidth={2.4}
                  opacity={0.65}
                />
              ))}
              {[90, 185, 280].map((gy) => (
                <path
                  key={`sgy-${gy}`}
                  d={`M 45 ${gy} Q 310 ${gy - 12} 575 ${gy - 6}`}
                  fill="none"
                  stroke={COLORS.sage}
                  strokeWidth={2.4}
                  opacity={0.65}
                />
              ))}
              {[130, 260, 390, 500].map((ax, i) => (
                <g key={`sa-${i}`}>
                  <circle cx={ax} cy={185} r={4.5} fill={COLORS.slateBlue} />
                  <line
                    x1={ax}
                    y1={185}
                    x2={ax + 34}
                    y2={165}
                    stroke={COLORS.sage}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                  <circle cx={ax + 34} cy={165} r={4.5} fill={COLORS.sage} />
                </g>
              ))}
            </svg>
            <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
              相邻区域保持平行与拓扑连续
            </div>
          </div>

          {/* Center Connector Pill */}
          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 495,
              transform: 'translate(-50%, -50%)',
              width: 72,
              height: 72,
              borderRadius: '50%',
              backgroundColor: COLORS.paper,
              border: `2px solid ${COLORS.amber}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 38,
              color: COLORS.amber,
              boxShadow: '0 8px 20px rgba(31, 36, 33, 0.08)',
            }}
          >
            +
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 2. Open-Source Approximate Sine Code Card (127.80s – 136.25s)       */}
      {/* ------------------------------------------------------------------- */}
      {codeOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: codeOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Header pill */}
          <div
            style={{
              position: 'absolute',
              top: 62,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              opacity: codeBadgeOpacity,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 32px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${COLORS.amber}`,
                fontSize: 38,
                color: COLORS.ink,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: COLORS.amber,
                }}
              />
              开源近似拟合算法 · 十余年前
            </div>
          </div>

          {/* Monospace Warm-Paper Code Card */}
          <div
            style={{
              position: 'absolute',
              left: 165,
              top: 152,
              width: 1590,
              borderRadius: 18,
              backgroundColor: '#FBF8F1',
              border: '2px solid rgba(31, 36, 33, 0.16)',
              boxShadow: '0 16px 40px rgba(31, 36, 33, 0.09)',
              padding: '28px 46px 22px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 16,
                marginBottom: 18,
                borderBottom: `1.5px solid ${COLORS.hairline}`,
                fontSize: 28,
                color: COLORS.inkMuted,
              }}
            >
              <span style={{ fontFamily: TYPOGRAPHY.monoFamily }}>
                eviltransform.py
              </span>
              <span>嵌套多频正弦波</span>
            </div>

            <div
              style={{
                fontFamily: TYPOGRAPHY.monoFamily,
                fontSize: 22,
                lineHeight: 1.72,
                color: COLORS.ink,
                whiteSpace: 'pre',
              }}
            >
              {CODE_LINES.map((line, idx) => {
                const lineReveal = progress(
                  t,
                  line.delay,
                  line.delay + 0.45,
                  easeOutCubic
                );
                const highlightP = progress(
                  t,
                  line.delay + 0.35,
                  line.delay + 1.0,
                  easeInOutCubic
                );
                return (
                  <div
                    key={idx}
                    style={{
                      opacity: lineReveal,
                      transform: `translateY(${(1 - lineReveal) * 8}px)`,
                    }}
                  >
                    {renderHighlightedLine(line, highlightP)}
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: `1px solid ${COLORS.hairline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 22,
                color: COLORS.inkMuted,
              }}
            >
              <span>代码摘自开源项目 eviltransform（googollee · MIT License）</span>
              <span>Python · WGS-84 → GCJ-02</span>
            </div>
          </div>

          {/* Bottom Highlight Summary */}
          {sinTagOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 816,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: sinTagOpacity,
              }}
            >
              <div
                style={{
                  padding: '12px 34px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(184, 74, 57, 0.09)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                多层不同频率的正弦函数嵌套叠加
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 3. Pre-rendered Manim 3D Sine Superposition Clip (136.00s – 153.20s) */}
      {/* ------------------------------------------------------------------- */}
      {t >= 135.75 && manimOpacity > 0.005 && (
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
                {hasPublicFile(PART3_CONFIG.manimClipFile) && (
                  <OffthreadVideo
                    src={staticFile(PART3_CONFIG.manimClipFile)}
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
            {/* Editorial Source Han Serif CN Callout Overlays */}
            {callout1Opacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  left: 72,
                  opacity: callout1Opacity,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.slateBlue}`,
                  fontSize: 34,
                  color: COLORS.slateBlue,
                }}
              >
                单一正弦波 · 光滑连续
              </div>
            )}

            {callout2Opacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  left: 72,
                  opacity: callout2Opacity,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.amber}`,
                  fontSize: 36,
                  color: COLORS.ink,
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: COLORS.amber,
                  }}
                />
                多频正弦波叠加
              </div>
            )}

            {calloutMacroOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  right: 72,
                  opacity: calloutMacroOpacity,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                宏观起伏不定 · 看似随机
              </div>
            )}

            {calloutLocalOpacity > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 132,
                  right: 72,
                  opacity: calloutLocalOpacity,
                  padding: '12px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.94)',
                  border: `2px solid ${COLORS.sage}`,
                  fontSize: 34,
                  color: COLORS.sage,
                }}
              >
                局部平滑连续 · 保拓扑
              </div>
            )}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
