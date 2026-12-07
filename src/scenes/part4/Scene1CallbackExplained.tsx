import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import {
  BorderMapVisuals,
  getBorderStopPoints,
  worldToScreen,
} from '../../components/BorderMapVisuals';
import { DESIGN_HEIGHT, DESIGN_WIDTH, PART4_CONFIG } from '../../config/videoConfig';
import { getBorderX } from '../../design/borderGeometry';
import { hasPublicFile } from '../../utils/staticAsset';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene1CallbackExplainedProps {
  /** Local Part 4 time in seconds (`frame / fps`), in [0, 51.6]. */
  t: number;
}

const BORDER_SCALE = 1.32;
const BORDER_FOCUS_X = 960;
const BORDER_FOCUS_Y = 540;

export const Scene1CallbackExplained: React.FC<
  Scene1CallbackExplainedProps
> = ({ t }) => {
  const { fps } = useVideoConfig();

  // ---------------------------------------------------------------------------
  // 1. Editorial Callback Slate (0.00s - 5.30s)
  // ---------------------------------------------------------------------------
  const slateOpacity = fadeInOut(t, 0.0, 0.45, 4.65, 5.25, easeInOutCubic);
  const slateY = interp(t, 0.0, 0.45, 18, 0, easeOutCubic);
  const slateRuleScale = progress(t, 0.15, 0.85, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Manim 3D Satellite & Imagery Resampling Clip (5.30s - 45.80s)
  // ---------------------------------------------------------------------------
  const satStartFrame = Math.round(PART4_CONFIG.manimSatelliteStartSec * fps);
  const satDurationFrames = Math.ceil(
    PART4_CONFIG.manimSatelliteDurationSec * fps
  );
  const manimOpacity = fadeInOut(
    t,
    5.15,
    5.85,
    45.1,
    45.85,
    easeInOutCubic
  );

  // Synced Source Han Serif CN callout phases over Manim 3D
  const banner1Opacity = fadeInOut(t, 5.5, 6.2, 10.1, 10.7, easeInOutCubic);
  const banner2Opacity = fadeInOut(t, 10.6, 11.3, 17.0, 17.6, easeInOutCubic);
  const banner3Opacity = fadeInOut(t, 17.4, 18.0, 24.4, 25.0, easeInOutCubic);
  const banner4Opacity = fadeInOut(t, 24.9, 25.6, 31.6, 32.2, easeInOutCubic);
  const banner5Opacity = fadeInOut(t, 32.0, 32.7, 44.8, 45.5, easeInOutCubic);

  // ---------------------------------------------------------------------------
  // 3. BorderMapVisuals Border Satellite Seam Callback (45.80s - 51.60s)
  // ---------------------------------------------------------------------------
  const borderSceneOpacity = fadeInOut(
    t,
    45.4,
    46.3,
    51.0,
    51.58,
    easeInOutCubic
  );
  const seamDrawP = progress(t, 46.2, 47.2, easeOutCubic);
  const borderCalloutOpacity = fadeInOut(
    t,
    46.3,
    46.95,
    50.95,
    51.5,
    easeInOutCubic
  );

  const { domStop, forStart } = getBorderStopPoints(1);
  const highwayMid = {
    x: (domStop.x + forStart.x) / 2,
    y: (domStop.y + forStart.y) / 2,
  };
  const riverAnchor = { x: getBorderX(300), y: 300 };
  const seamScreen = worldToScreen(
    highwayMid.x,
    highwayMid.y,
    BORDER_SCALE,
    BORDER_FOCUS_X,
    BORDER_FOCUS_Y
  );
  const calloutAnchor = { x: 1345, y: 690 };

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* 1. Editorial Callback Slate */}
      {slateOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 26,
            opacity: slateOpacity,
            transform: `translateY(${slateY}px)`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '6px 22px',
              borderRadius: 999,
              backgroundColor: 'rgba(78, 101, 122, 0.12)',
              border: `1.5px solid ${COLORS.slateBlue}`,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.slateBlue,
            }}
          >
            回到开头
          </div>
          <div
            style={{
              fontSize: 92,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
              lineHeight: 1.15,
            }}
          >
            开头现象 · 原理揭晓
          </div>
          <div
            style={{
              width: 240,
              height: 3,
              backgroundColor: COLORS.sage,
              transform: `scaleX(${slateRuleScale})`,
              transformOrigin: 'center',
            }}
          />
          <div
            style={{
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
            }}
          >
            为什么谷歌路网会错位、国界卫星影像会不一致？
          </div>
        </div>
      )}

      {/* 2. Manim 3D Satellite & Resampling Stack (5.30s - 45.80s) */}
      {t >= 5.1 && t <= 45.95 && manimOpacity > 0.005 && (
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
            <Sequence from={satStartFrame} durationInFrames={satDurationFrames}>
              <AbsoluteFill
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {hasPublicFile(PART4_CONFIG.manimSatelliteClip) && (
                  <OffthreadVideo
                    src={staticFile(PART4_CONFIG.manimSatelliteClip)}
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
            {/* Synced Top Source Han Serif CN Callout Banners (keeps center 3D & bottom y>=950 clear) */}
            {[
              {
                op: banner1Opacity,
                text: '卫星航拍地球 · 获取真实 WGS-84 影像',
                color: COLORS.slateBlue,
              },
              {
                op: banner2Opacity,
                text: '谷歌地图：真实 WGS-84 影像  +  国内 GCJ-02 路网',
                color: COLORS.amber,
              },
              {
                op: banner3Opacity,
                text: 'GCJ-02 路网 ⊕ WGS-84 影像 → 无法重合',
                color: COLORS.brickRed,
              },
              {
                op: banner4Opacity,
                text: '高德 / 百度：将卫星影像按 GCJ-02 规律拉伸重采样',
                color: COLORS.amber,
              },
              {
                op: banner5Opacity,
                text: '影像强行拉歪为火星坐标 → 与路网完美贴合',
                color: COLORS.sage,
              },
            ].map((item) =>
              item.op > 0.01 ? (
                <div
                  key={item.text}
                  style={{
                    position: 'absolute',
                    top: 42,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    opacity: item.op,
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '10px 28px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(247, 243, 235, 0.95)',
                      border: `1.5px solid ${item.color}`,
                      boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                      fontSize: 34,
                      fontWeight: TYPOGRAPHY.defaultWeight,
                      color: item.color,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        backgroundColor: item.color,
                      }}
                    />
                    {item.text}
                  </div>
                </div>
              ) : null
            )}
          </div>
        </>
      )}

      {/* 3. BorderMapVisuals Border Satellite Seam Callback (45.80s - 51.60s) */}
      {t >= 45.35 && borderSceneOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: borderSceneOpacity,
            pointerEvents: 'none',
          }}
        >
          <BorderMapVisuals
            scale={BORDER_SCALE}
            focusX={BORDER_FOCUS_X}
            focusY={BORDER_FOCUS_Y}
            satelliteMix={1}
            shiftMix={1}
            referenceCorridorOpacity={0}
            borderOpacity={1}
            providerBadge={{
              label: '国界左右影像对比',
              accentColor: COLORS.brickRed,
              opacity: 1,
            }}
          >
            <g>
              <rect
                x={riverAnchor.x - 26}
                y={riverAnchor.y - 38}
                width={52}
                height={76}
                rx={10}
                fill="rgba(184, 74, 57, 0.12)"
                stroke={COLORS.brickRed}
                strokeWidth={2.8}
                strokeDasharray="240"
                strokeDashoffset={240 * (1 - seamDrawP)}
              />
              <rect
                x={highwayMid.x - 30}
                y={highwayMid.y - 46}
                width={60}
                height={92}
                rx={12}
                fill="rgba(184, 74, 57, 0.14)"
                stroke={COLORS.brickRed}
                strokeWidth={3}
                strokeDasharray="280"
                strokeDashoffset={280 * (1 - seamDrawP)}
              />
            </g>
          </BorderMapVisuals>

          {/* Left vs Right cause tags */}
          {borderCalloutOpacity > 0.01 && (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: 165,
                  top: 320,
                  opacity: borderCalloutOpacity,
                  padding: '10px 22px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: `2px solid ${COLORS.amber}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.12)',
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.ink,
                  whiteSpace: 'nowrap',
                }}
              >
                境内：影像已按 <span style={{ color: COLORS.brickRed }}>GCJ-02</span> 重采样
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: 1365,
                  top: 320,
                  opacity: borderCalloutOpacity,
                  padding: '10px 22px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.95)',
                  border: `2px solid ${COLORS.slateBlue}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.12)',
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.slateBlue,
                  whiteSpace: 'nowrap',
                }}
              >
                境外：保持原始 WGS-84 影像
              </div>

              <svg
                width={DESIGN_WIDTH}
                height={DESIGN_HEIGHT}
                viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
                style={{ position: 'absolute', inset: 0 }}
              >
                <g opacity={borderCalloutOpacity}>
                  <polyline
                    points={`${seamScreen.x + 36},${seamScreen.y + 18} ${calloutAnchor.x - 190},${calloutAnchor.y - 26} ${calloutAnchor.x},${calloutAnchor.y - 26}`}
                    fill="none"
                    stroke={COLORS.brickRed}
                    strokeWidth={2.6}
                  />
                  <circle
                    cx={seamScreen.x + 36}
                    cy={seamScreen.y + 18}
                    r={5}
                    fill={COLORS.brickRed}
                  />
                </g>
              </svg>

              <div
                style={{
                  position: 'absolute',
                  left: calloutAnchor.x,
                  top: calloutAnchor.y,
                  transform: 'translate(-50%, -50%)',
                  opacity: borderCalloutOpacity,
                  padding: '12px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2px solid ${COLORS.brickRed}`,
                  boxShadow: '0 10px 28px rgba(31, 36, 33, 0.14)',
                  fontSize: 34,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  color: COLORS.brickRed,
                  whiteSpace: 'nowrap',
                }}
              >
                国界左右影像不一致 · 原因揭晓
              </div>
            </>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
