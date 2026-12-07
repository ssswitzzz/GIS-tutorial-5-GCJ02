import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NeighborhoodMap } from '../../components/NeighborhoodMap';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import { Point, pointsToSvgPath } from '../../design/borderGeometry';
import { evalMultiSine } from '../../design/gcj02Math';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene5WavelengthTopologyProps {
  /** Local Part 3 timeline time in seconds (`frame / fps`), in [153.20, 181.50]. */
  t: number;
}

const CHART_X = 120;
const CHART_Y = 52;
const CHART_W = 1680;
const CHART_H = 278;
const AXIS_Y = CHART_Y + 158;
const AMP_PX = 62;
const PLOT_LEFT = CHART_X + 260;
const PLOT_RIGHT = CHART_X + CHART_W - 60;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;

function evalChartPoint(u: number, wavelengthScale: number): Point {
  const xNorm = (u - 0.5) * 6.4;
  const yVal = evalMultiSine(xNorm, wavelengthScale);
  return {
    x: PLOT_LEFT + u * PLOT_W,
    y: AXIS_Y - yVal * AMP_PX,
  };
}

export const Scene5WavelengthTopology: React.FC<
  Scene5WavelengthTopologyProps
> = ({ t }) => {
  const sceneOpacity = fadeInOut(
    t,
    153.20,
    153.75,
    180.90,
    181.50,
    easeInOutCubic
  );

  // 1. Short-wavelength fold phase (153.20s – 161.20s)
  const foldEnter = progress(t, 153.80, 156.20, easeInOutCubic);
  // 2. Stretch wavelength & unfold parallel streets (161.80s – 169.50s)
  const stretchP = progress(t, 161.80, 169.50, easeInOutCubic);

  const wavelengthScale = interp(
    t,
    161.80,
    169.50,
    0.18,
    3.4,
    easeInOutCubic
  );
  const foldMix = foldEnter * (1 - progress(t, 162.20, 168.50, easeInOutCubic));
  const smoothShiftMix = progress(t, 164.00, 169.00, easeInOutCubic);

  // 3. 1 km local window + smooth navigation (173.30s – 181.50s)
  const windowReveal = progress(t, 173.40, 175.00, easeOutCubic);
  const navDrive = progress(t, 173.80, 180.40, easeInOutCubic);

  // Badges opacity
  const foldBadgeOpacity = fadeInOut(
    t,
    154.60,
    155.30,
    161.60,
    162.50,
    easeInOutCubic
  );
  const stretchBadgeOpacity = progress(t, 163.50, 164.60, easeOutCubic);
  const navBadgeOpacity = progress(t, 174.40, 175.40, easeOutCubic);

  // Build waveform curve
  const wavePoints: Point[] = [];
  const samples = 240;
  for (let i = 0; i <= samples; i++) {
    wavePoints.push(evalChartPoint(i / samples, wavelengthScale));
  }
  const wavePath = pointsToSvgPath(wavePoints);

  // Wavelength span bracket for stretched wave (approx half-period indicator)
  const bracketU1 = 0.22;
  const bracketU2 = 0.78;
  const bracketX1 = PLOT_LEFT + bracketU1 * PLOT_W;
  const bracketX2 = PLOT_LEFT + bracketU2 * PLOT_W;

  // 1 km local window centered at u = 0.50 (width ~ 86px)
  const winU1 = 0.46;
  const winU2 = 0.54;
  const winP1 = evalChartPoint(winU1, wavelengthScale);
  const winP2 = evalChartPoint(winU2, wavelengthScale);

  const curveColor =
    stretchP < 0.35
      ? COLORS.brickRed
      : stretchP < 0.8
        ? COLORS.amber
        : COLORS.sage;

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        color: COLORS.ink,
        opacity: sceneOpacity,
      }}
    >
      {/* Top Waveform Panel */}
      <svg
        width={DESIGN_WIDTH}
        height={DESIGN_HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Chart card */}
        <rect
          x={CHART_X}
          y={CHART_Y}
          width={CHART_W}
          height={CHART_H}
          rx={18}
          fill="rgba(250, 246, 238, 0.96)"
          stroke="rgba(31, 36, 33, 0.18)"
          strokeWidth={2}
        />

        {/* Fixed amplitude envelope guides (±62px = ±50..700m) */}
        <line
          x1={PLOT_LEFT}
          y1={AXIS_Y - AMP_PX}
          x2={PLOT_RIGHT}
          y2={AXIS_Y - AMP_PX}
          stroke="rgba(197, 139, 42, 0.32)"
          strokeWidth={1.5}
          strokeDasharray="8 8"
        />
        <line
          x1={PLOT_LEFT}
          y1={AXIS_Y + AMP_PX}
          x2={PLOT_RIGHT}
          y2={AXIS_Y + AMP_PX}
          stroke="rgba(197, 139, 42, 0.32)"
          strokeWidth={1.5}
          strokeDasharray="8 8"
        />
        <line
          x1={PLOT_LEFT}
          y1={AXIS_Y}
          x2={PLOT_RIGHT}
          y2={AXIS_Y}
          stroke="rgba(31, 36, 33, 0.22)"
          strokeWidth={1.5}
        />

        {/* Amplitude double-arrow indicator on left margin */}
        <line
          x1={PLOT_LEFT - 26}
          y1={AXIS_Y - AMP_PX}
          x2={PLOT_LEFT - 26}
          y2={AXIS_Y + AMP_PX}
          stroke={COLORS.amber}
          strokeWidth={2.5}
        />
        <line
          x1={PLOT_LEFT - 34}
          y1={AXIS_Y - AMP_PX}
          x2={PLOT_LEFT - 18}
          y2={AXIS_Y - AMP_PX}
          stroke={COLORS.amber}
          strokeWidth={2.5}
        />
        <line
          x1={PLOT_LEFT - 34}
          y1={AXIS_Y + AMP_PX}
          x2={PLOT_LEFT - 18}
          y2={AXIS_Y + AMP_PX}
          stroke={COLORS.amber}
          strokeWidth={2.5}
        />

        {/* 1 km local window highlight */}
        {windowReveal > 0.01 && (
          <g opacity={windowReveal}>
            <rect
              x={winP1.x}
              y={AXIS_Y - AMP_PX - 12}
              width={winP2.x - winP1.x}
              height={AMP_PX * 2 + 24}
              rx={8}
              fill="rgba(94, 122, 107, 0.16)"
              stroke={COLORS.sage}
              strokeWidth={2.2}
            />
            <circle cx={winP1.x} cy={winP1.y} r={5.5} fill={COLORS.sage} />
            <circle cx={winP2.x} cy={winP2.y} r={5.5} fill={COLORS.sage} />
            {/* Leader to bottom-right of chart */}
            <line
              x1={winP2.x}
              y1={AXIS_Y + AMP_PX + 12}
              x2={winP2.x + 65}
              y2={CHART_Y + CHART_H - 28}
              stroke={COLORS.sage}
              strokeWidth={2}
            />
          </g>
        )}

        {/* Multi-sine curve */}
        <path
          d={wavePath}
          fill="none"
          stroke={curveColor}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Stretched wavelength bracket */}
        {stretchBadgeOpacity > 0.01 && (
          <g opacity={stretchBadgeOpacity}>
            <line
              x1={bracketX1}
              y1={CHART_Y + 34}
              x2={bracketX2}
              y2={CHART_Y + 34}
              stroke={COLORS.slateBlue}
              strokeWidth={2.2}
            />
            <line
              x1={bracketX1}
              y1={CHART_Y + 24}
              x2={bracketX1}
              y2={CHART_Y + 44}
              stroke={COLORS.slateBlue}
              strokeWidth={2.2}
            />
            <line
              x1={bracketX2}
              y1={CHART_Y + 24}
              x2={bracketX2}
              y2={CHART_Y + 44}
              stroke={COLORS.slateBlue}
              strokeWidth={2.2}
            />
          </g>
        )}
      </svg>

      {/* Left Margin Fixed Amplitude Label */}
      <div
        style={{
          position: 'absolute',
          left: CHART_X + 24,
          top: AXIS_Y - 38,
          width: 205,
          fontSize: 30,
          color: COLORS.amber,
          lineHeight: 1.25,
          pointerEvents: 'none',
        }}
      >
        总偏移量
        <br />
        50–700 m
      </div>

      {/* Top Chart Status Labels */}
      {foldBadgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: PLOT_LEFT + 20,
            top: CHART_Y + 18,
            opacity: foldBadgeOpacity,
            fontSize: 32,
            color: COLORS.brickRed,
            pointerEvents: 'none',
          }}
        >
          短波长 · 偏移变化过快
        </div>
      )}

      {stretchBadgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: (bracketX1 + bracketX2) / 2,
            top: CHART_Y + 14,
            transform: 'translateX(-50%)',
            opacity: stretchBadgeOpacity,
            padding: '2px 20px',
            backgroundColor: '#FAF6EE',
            fontSize: 30,
            color: COLORS.slateBlue,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          波长拉长至 50–100 km / 周期
        </div>
      )}

      {windowReveal > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: winP2.x + 72,
            top: CHART_Y + CHART_H - 54,
            opacity: windowReveal,
            fontSize: 30,
            color: COLORS.sage,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          1 km 局部窗口：变化 ≈ 几米甚至 &lt; 1 m
        </div>
      )}

      {/* Bottom NeighborhoodMap demonstrating Fold vs Unfold & Navigation */}
      <NeighborhoodMap
        foldMix={foldMix}
        smoothWaveMix={smoothShiftMix * 0.45}
        smoothShift={{
          dx: smoothShiftMix * 28,
          dy: smoothShiftMix * -18,
        }}
        showTrueGhost={smoothShiftMix > 0.25}
        showGpsDot={windowReveal > 0.2}
        gpsShiftMix={windowReveal > 0.2 ? 1 : 0}
        navProgress={navDrive}
        scale={0.72}
        offsetY={112}
      />

      {/* Side Flank Callouts (completely clear of map frame x=384..1536 & y>=950) */}
      {foldBadgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 38,
            top: 525,
            width: 320,
            opacity: foldBadgeOpacity,
            padding: '16px 18px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.brickRed}`,
            boxShadow: '0 8px 22px rgba(31, 36, 33, 0.08)',
            fontSize: 28,
            color: COLORS.brickRed,
            lineHeight: 1.45,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          变化过快 · 短波长
          <br />
          网格折叠 · 拓扑破坏
        </div>
      )}

      {stretchBadgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 38,
            top: 525,
            width: 320,
            opacity: stretchBadgeOpacity,
            padding: '16px 18px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.sage}`,
            boxShadow: '0 8px 22px rgba(31, 36, 33, 0.08)',
            fontSize: 28,
            color: COLORS.sage,
            lineHeight: 1.45,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          波长极长 · 局部平缓
          <br />
          平行路网拓扑完好
        </div>
      )}

      {navBadgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 44,
            top: 535,
            width: 310,
            opacity: navBadgeOpacity,
            padding: '18px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.sage}`,
            boxShadow: '0 8px 22px rgba(31, 36, 33, 0.08)',
            fontSize: 32,
            color: COLORS.ink,
            lineHeight: 1.35,
            pointerEvents: 'none',
          }}
        >
          日常导航
          <br />
          <span style={{ color: COLORS.sage }}>完全不受影响</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
