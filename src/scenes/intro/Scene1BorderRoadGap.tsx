import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  BorderMapVisuals,
  getBorderStopPoints,
  worldToScreen,
} from '../../components/BorderMapVisuals';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene1BorderRoadGapProps {
  /** Global timeline time in seconds (`frame / fps`), in [0, 24.57]. */
  t: number;
}

const BASE_SCREEN_W = 398;
const BASE_SCREEN_H = 720;
const BASE_SCREEN_RX = 34;
const BASE_BEZEL_W = 434;
const BASE_BEZEL_H = 758;
const BASE_BEZEL_RX = 50;

function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `M ${x + rr} ${y}`,
    `H ${x + w - rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + w} ${y + rr}`,
    `V ${y + h - rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}`,
    `H ${x + rr}`,
    `A ${rr} ${rr} 0 0 1 ${x} ${y + h - rr}`,
    `V ${y + rr}`,
    `A ${rr} ${rr} 0 0 1 ${x + rr} ${y}`,
    'Z',
  ].join(' ');
}

export const Scene1BorderRoadGap: React.FC<Scene1BorderRoadGapProps> = ({
  t,
}) => {
  // --- Camera & Phone Zoom Choreography ---
  const phoneEnterOpacity = progress(t, 0.0, 0.4, easeOutCubic);
  const phoneScale = 1 + 4.4 * progress(t, 5.5, 8.2, easeInOutCubic);
  const phoneCenterY = interp(t, 5.5, 8.2, 490, 540, easeInOutCubic);
  const bezelOpacity =
    t < 8.3
      ? phoneEnterOpacity * (1 - progress(t, 6.8, 8.1, easeInOutCubic))
      : 0;
  const phoneUiOpacity =
    t < 6.4
      ? phoneEnterOpacity * (1 - progress(t, 5.4, 6.25, easeInOutCubic))
      : 0;

  const screenW = BASE_SCREEN_W * phoneScale;
  const screenH = BASE_SCREEN_H * phoneScale;
  const screenRx = BASE_SCREEN_RX * phoneScale;
  const screenX = DESIGN_WIDTH / 2 - screenW / 2;
  const screenY = phoneCenterY - screenH / 2;

  const screenMask =
    t < 8.25
      ? {
          x: screenX,
          y: screenY,
          width: screenW,
          height: screenH,
          rx: screenRx,
        }
      : undefined;

  // Map camera: gentle pan inside phone (0..5.5s) -> zoom to border (5.5..10.5s) -> push into road gap (10.5..15.2s)
  const focusX =
    t < 5.5
      ? interp(t, 0.0, 5.5, 445, 515, easeInOutCubic)
      : interp(t, 5.5, 10.5, 515, 960, easeInOutCubic);

  const focusY =
    t < 5.5
      ? interp(t, 0.0, 5.5, 568, 560, easeInOutCubic)
      : interp(t, 5.5, 10.5, 560, 540, easeInOutCubic);

  const mapScale =
    t < 5.5
      ? 0.56
      : t < 10.5
        ? interp(t, 5.5, 10.5, 0.56, 1.0, easeInOutCubic)
        : interp(t, 10.5, 15.2, 1.0, 1.32, easeInOutCubic);

  const viewportCenterY =
    t < 8.2 ? interp(t, 5.5, 8.2, 490, 540, easeInOutCubic) : 540;

  // --- Map Layer & Badge Visibility ---
  const borderOpacity = progress(t, 7.2, 9.2, easeOutCubic);
  const providerOpacity = progress(t, 8.2, 9.3, easeOutCubic);
  const modePillOpacity = progress(t, 23.6, 24.3, easeOutCubic);

  const referenceCorridorOpacity =
    0.72 * fadeInOut(t, 11.8, 13.5, 23.8, 24.55, easeInOutCubic);
  const corridorLabelOpacity = fadeInOut(
    t,
    13.0,
    14.0,
    17.4,
    18.3,
    easeInOutCubic
  );

  // Pulsing GPS dot inside the phone view
  const dotOpacity =
    t < 6.8
      ? phoneEnterOpacity * (1 - progress(t, 5.4, 6.7, easeInOutCubic))
      : 0;
  const dotPulse = 0.5 + 0.5 * Math.sin(t * 2.8);

  // --- Border Gap & Offset Callouts (18.50s .. 24.57s) ---
  const { domStop, forStart } = getBorderStopPoints(1);

  const stopRingP = progress(t, 18.5, 19.35, easeOutCubic);
  const stopHighlightOpacity = fadeInOut(
    t,
    18.5,
    19.0,
    24.0,
    24.55,
    easeInOutCubic
  );
  const stopCalloutOpacity = fadeInOut(
    t,
    18.6,
    19.2,
    21.05,
    21.55,
    easeInOutCubic
  );

  const bracketP = progress(t, 21.3, 22.3, easeOutCubic);
  const offsetHighlightOpacity = fadeInOut(
    t,
    21.27,
    21.8,
    24.0,
    24.55,
    easeInOutCubic
  );
  const offsetCalloutOpacity = fadeInOut(
    t,
    21.4,
    22.0,
    24.0,
    24.55,
    easeInOutCubic
  );

  // Screen-space anchor calculations from live world coordinates
  const domStopScreen = worldToScreen(
    domStop.x,
    domStop.y,
    mapScale,
    focusX,
    focusY,
    DESIGN_WIDTH / 2,
    viewportCenterY
  );
  const forStartScreen = worldToScreen(
    forStart.x,
    forStart.y,
    mapScale,
    focusX,
    focusY,
    DESIGN_WIDTH / 2,
    viewportCenterY
  );
  const corridorLabelScreen = worldToScreen(
    1170,
    474,
    mapScale,
    focusX,
    focusY,
    DESIGN_WIDTH / 2,
    viewportCenterY
  );

  // Callout label anchor coordinates (kept clear of subtitle zone y >= 950)
  const stopCardAnchor = { x: 560, y: 292 };
  const offsetCardAnchor = { x: 1320, y: 695 };

  // Bezel path (outer rounded rect minus inner screen cutout)
  const bezelW = BASE_BEZEL_W * phoneScale;
  const bezelH = BASE_BEZEL_H * phoneScale;
  const bezelX = DESIGN_WIDTH / 2 - bezelW / 2;
  const bezelY = phoneCenterY - bezelH / 2;
  const bezelRx = BASE_BEZEL_RX * phoneScale;

  const bezelEvenOddPath = `${roundedRectPath(
    bezelX,
    bezelY,
    bezelW,
    bezelH,
    bezelRx
  )} ${roundedRectPath(screenX, screenY, screenW, screenH, screenRx)}`;

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* Phone soft drop shadow on warm paper */}
      {bezelOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: bezelX,
            top: bezelY + 18 * phoneScale,
            width: bezelW,
            height: bezelH,
            borderRadius: bezelRx,
            boxShadow: '0 28px 70px rgba(31, 36, 33, 0.22)',
            opacity: bezelOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Core Vector Border Map */}
      <BorderMapVisuals
        scale={mapScale}
        focusX={focusX}
        focusY={focusY}
        viewportCenterY={viewportCenterY}
        satelliteMix={0}
        shiftMix={1}
        referenceCorridorOpacity={referenceCorridorOpacity}
        borderOpacity={borderOpacity}
        screenMask={screenMask}
        providerBadge={{
          label: '国内互联网地图',
          accentColor: COLORS.amber,
          opacity: providerOpacity,
        }}
        modePill={{
          visible: modePillOpacity > 0.01,
          satelliteProgress: 0,
          opacity: modePillOpacity,
        }}
      >
        {/* Pulsing location dot inside domestic town (0..6.8s) */}
        {dotOpacity > 0.01 && (
          <g opacity={dotOpacity}>
            <circle
              cx={446}
              cy={568}
              r={20 + 24 * dotPulse}
              fill={COLORS.slateBlue}
              opacity={(1 - dotPulse) * 0.28}
            />
            <circle
              cx={446}
              cy={568}
              r={16}
              fill={COLORS.paper}
              stroke="rgba(31, 36, 33, 0.14)"
              strokeWidth={2}
            />
            <circle cx={446} cy={568} r={10} fill={COLORS.slateBlue} />
          </g>
        )}

        {/* Domestic highway termination highlight at border (18.50s+) */}
        {stopHighlightOpacity > 0.01 && (
          <g opacity={stopHighlightOpacity}>
            <circle
              cx={domStop.x}
              cy={domStop.y}
              r={12 + 12 * stopRingP}
              fill="rgba(184, 74, 57, 0.14)"
              stroke={COLORS.brickRed}
              strokeWidth={3.2}
            />
            {/* Crisp perpendicular termination bar along road normal */}
            <line
              x1={domStop.x - 5}
              y1={domStop.y - 16}
              x2={domStop.x + 5}
              y2={domStop.y + 16}
              stroke={COLORS.brickRed}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Foreign road offset highlight & displacement bracket (21.27s+) */}
        {offsetHighlightOpacity > 0.01 && (
          <g opacity={offsetHighlightOpacity}>
            <circle
              cx={forStart.x}
              cy={forStart.y}
              r={20}
              fill="rgba(184, 74, 57, 0.12)"
              stroke={COLORS.brickRed}
              strokeWidth={3.2}
            />
            {/* Stepped displacement bracket connecting domStop -> forStart */}
            <path
              d={`M ${domStop.x + 12} ${domStop.y} L ${Math.max(domStop.x, forStart.x) + 46} ${domStop.y} L ${Math.max(domStop.x, forStart.x) + 46} ${forStart.y} L ${forStart.x + 18} ${forStart.y}`}
              fill="none"
              stroke={COLORS.brickRed}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="190"
              strokeDashoffset={190 * (1 - bracketP)}
            />
            {/* Arrowhead pointing to displaced foreign start */}
            {bracketP > 0.7 && (
              <polygon
                points={`${forStart.x + 16},${forStart.y} ${forStart.x + 28},${forStart.y - 7} ${forStart.x + 28},${forStart.y + 7}`}
                fill={COLORS.brickRed}
                opacity={(bracketP - 0.7) / 0.3}
              />
            )}
          </g>
        )}
      </BorderMapVisuals>

      {/* Minimalist Phone Chassis Bezel & Mobile Map Header (0..8.3s) */}
      {bezelOpacity > 0.01 && (
        <svg
          width={DESIGN_WIDTH}
          height={DESIGN_HEIGHT}
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: bezelOpacity,
          }}
        >
          {/* Outer phone body with transparent inner screen */}
          <path
            d={bezelEvenOddPath}
            fill="#262B28"
            fillRule="evenodd"
            stroke="rgba(247, 243, 235, 0.32)"
            strokeWidth={2 * phoneScale}
          />
          {/* Subtle inner screen rim */}
          <rect
            x={screenX}
            y={screenY}
            width={screenW}
            height={screenH}
            rx={screenRx}
            fill="none"
            stroke="rgba(31, 36, 33, 0.45)"
            strokeWidth={2 * phoneScale}
          />
          {/* Top speaker / sensor pill */}
          <rect
            x={DESIGN_WIDTH / 2 - 44 * phoneScale}
            y={screenY + 14 * phoneScale}
            width={88 * phoneScale}
            height={18 * phoneScale}
            rx={9 * phoneScale}
            fill="#1A1E1B"
          />
          {/* Bottom home indicator bar */}
          <rect
            x={DESIGN_WIDTH / 2 - 58 * phoneScale}
            y={screenY + screenH - 18 * phoneScale}
            width={116 * phoneScale}
            height={5 * phoneScale}
            rx={2.5 * phoneScale}
            fill="rgba(31, 36, 33, 0.35)"
          />
        </svg>
      )}

      {/* Minimalist Mobile Map Search Pill inside the phone screen (0..6.3s) */}
      {phoneUiOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: screenX + 22 * phoneScale,
            top: screenY + 46 * phoneScale,
            width: screenW - 44 * phoneScale,
            opacity: phoneUiOpacity,
            pointerEvents: 'none',
            transform: `scale(${phoneScale})`,
            transformOrigin: 'top left',
          }}
        >
          <div
            style={{
              width: BASE_SCREEN_W - 44,
              padding: '10px 18px',
              borderRadius: 14,
              backgroundColor: 'rgba(247, 243, 235, 0.94)',
              border: '1px solid rgba(31, 36, 33, 0.14)',
              boxShadow: '0 6px 18px rgba(31, 36, 33, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 22,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
            }}
          >
            <span>手机地图 · 实时位置</span>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: COLORS.slateBlue,
              }}
            />
          </div>
        </div>
      )}

      {/* Real Continuous Corridor Inline Label (13.0..18.3s) */}
      {corridorLabelOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: corridorLabelScreen.x,
            top: corridorLabelScreen.y - 44,
            transform: 'translate(-50%, -100%)',
            opacity: corridorLabelOpacity,
            pointerEvents: 'none',
            padding: '6px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.92)',
            border: `1.5px solid ${COLORS.slateBlue}`,
            color: COLORS.slateBlue,
            fontSize: 30,
            fontWeight: TYPOGRAPHY.defaultWeight,
            letterSpacing: TYPOGRAPHY.letterSpacing,
            whiteSpace: 'nowrap',
          }}
        >
          现实连续公路走向
        </div>
      )}

      {/* Leader lines + editorial callouts for border road gap & offset */}
      {(stopCalloutOpacity > 0.01 || offsetCalloutOpacity > 0.01) && (
        <svg
          width={DESIGN_WIDTH}
          height={DESIGN_HEIGHT}
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {stopCalloutOpacity > 0.01 && (
            <g opacity={stopCalloutOpacity}>
              <polyline
                points={`${domStopScreen.x - 16},${domStopScreen.y - 16} ${stopCardAnchor.x + 120},${stopCardAnchor.y + 34} ${stopCardAnchor.x},${stopCardAnchor.y + 34}`}
                fill="none"
                stroke={COLORS.brickRed}
                strokeWidth={2.4}
              />
              <circle
                cx={domStopScreen.x - 16}
                cy={domStopScreen.y - 16}
                r={4.5}
                fill={COLORS.brickRed}
              />
            </g>
          )}
          {offsetCalloutOpacity > 0.01 && (
            <g opacity={offsetCalloutOpacity}>
              <polyline
                points={`${forStartScreen.x + 18},${forStartScreen.y + 18} ${offsetCardAnchor.x - 140},${offsetCardAnchor.y - 26} ${offsetCardAnchor.x},${offsetCardAnchor.y - 26}`}
                fill="none"
                stroke={COLORS.brickRed}
                strokeWidth={2.4}
              />
              <circle
                cx={forStartScreen.x + 18}
                cy={forStartScreen.y + 18}
                r={4.5}
                fill={COLORS.brickRed}
              />
            </g>
          )}
        </svg>
      )}

      {stopCalloutOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: stopCardAnchor.x,
            top: stopCardAnchor.y,
            transform: 'translate(-50%, -50%)',
            opacity: stopCalloutOpacity,
            pointerEvents: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 24px',
            borderRadius: 12,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.brickRed}`,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.12)',
            fontSize: 34,
            fontWeight: TYPOGRAPHY.defaultWeight,
            letterSpacing: TYPOGRAPHY.letterSpacing,
            color: COLORS.brickRed,
            whiteSpace: 'nowrap',
          }}
        >
          路到边界戛然而止
        </div>
      )}

      {offsetCalloutOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: offsetCardAnchor.x,
            top: offsetCardAnchor.y,
            transform: 'translate(-50%, -50%)',
            opacity: offsetCalloutOpacity,
            pointerEvents: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 24px',
            borderRadius: 12,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.brickRed}`,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.12)',
            fontSize: 34,
            fontWeight: TYPOGRAPHY.defaultWeight,
            letterSpacing: TYPOGRAPHY.letterSpacing,
            color: COLORS.brickRed,
            whiteSpace: 'nowrap',
          }}
        >
          对岸道路凭空错位
        </div>
      )}
    </AbsoluteFill>
  );
};
