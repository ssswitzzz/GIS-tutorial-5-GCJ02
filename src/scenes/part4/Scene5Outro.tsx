import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  Point,
  pointsToSvgPath,
  projectGlobePoint,
} from '../../design/borderGeometry';
import {
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene5OutroProps {
  /** Local Part 4 timeline time in seconds (`frame / fps`), in [159.30, 170.70]. */
  t: number;
}

const GLOBE_CX = 450;
const GLOBE_CY = 468;
const GLOBE_R = 228;

function buildGlobeArcs(
  samples: Array<{ lat: number; lon: number }>,
  rotLonDeg: number,
  tiltLatDeg: number
): string[] {
  const paths: string[] = [];
  let run: Point[] = [];
  for (const s of samples) {
    const p = projectGlobePoint(
      s.lat,
      s.lon,
      rotLonDeg,
      tiltLatDeg,
      GLOBE_CX,
      GLOBE_CY,
      GLOBE_R
    );
    if (p.visible) {
      run.push({ x: p.x, y: p.y });
    } else if (run.length > 1) {
      paths.push(pointsToSvgPath(run));
      run = [];
    } else {
      run = [];
    }
  }
  if (run.length > 1) paths.push(pointsToSvgPath(run));
  return paths;
}

export const Scene5Outro: React.FC<Scene5OutroProps> = ({ t }) => {
  const enterOpacity = progress(t, 159.30, 160.10, easeOutCubic);
  const titleReveal = progress(t, 159.65, 160.75, easeOutCubic);
  const ruleScale = progress(t, 160.20, 161.20, easeOutQuart);
  const chainReveal = progress(t, 161.10, 162.50, easeOutCubic);
  const subtitleReveal = progress(t, 162.40, 163.80, easeOutCubic);
  const calloutReveal = progress(t, 166.00, 167.20, easeOutCubic);

  // Smoothly rotates and settles cleanly by 169.50s (holds steady through 170.70s)
  const rotLonDeg = interp(t, 159.30, 169.50, -135, -92, easeInOutCubic);
  const tiltLatDeg = 20;

  const meridians: string[] = [];
  for (let lon = -180; lon < 180; lon += 20) {
    const samples: Array<{ lat: number; lon: number }> = [];
    for (let lat = -84; lat <= 84; lat += 4) {
      samples.push({ lat, lon });
    }
    meridians.push(...buildGlobeArcs(samples, rotLonDeg, tiltLatDeg));
  }

  const parallels: string[] = [];
  for (let lat = -60; lat <= 60; lat += 20) {
    const samples: Array<{ lat: number; lon: number }> = [];
    for (let lon = -180; lon <= 180; lon += 5) {
      samples.push({ lat, lon });
    }
    parallels.push(...buildGlobeArcs(samples, rotLonDeg, tiltLatDeg));
  }

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        color: COLORS.ink,
        opacity: enterOpacity,
      }}
    >
      {/* Left Orthographic Wireframe Globe */}
      <svg
        width={DESIGN_WIDTH}
        height={DESIGN_HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <circle
          cx={GLOBE_CX}
          cy={GLOBE_CY}
          r={GLOBE_R}
          fill="rgba(78, 101, 122, 0.05)"
          stroke={COLORS.slateBlue}
          strokeWidth={2.6}
        />
        <circle
          cx={GLOBE_CX}
          cy={GLOBE_CY}
          r={GLOBE_R + 14}
          fill="none"
          stroke={COLORS.slateBlue}
          strokeWidth={1.2}
          strokeDasharray="5 9"
          opacity={0.42}
        />
        {meridians.map((d, i) => (
          <path
            key={`om-${i}`}
            d={d}
            fill="none"
            stroke={COLORS.slateBlue}
            strokeWidth={1.45}
            opacity={0.48}
          />
        ))}
        {parallels.map((d, i) => (
          <path
            key={`op-${i}`}
            d={d}
            fill="none"
            stroke={COLORS.slateBlue}
            strokeWidth={1.45}
            opacity={0.48}
          />
        ))}
      </svg>

      {/* Right Editorial Knowledge Summary & Closing Callout */}
      <div
        style={{
          position: 'absolute',
          left: 780,
          top: 215,
          width: 980,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 28,
          pointerEvents: 'none',
        }}
      >
        {/* Main Title */}
        <div
          style={{
            fontSize: 108,
            color: COLORS.ink,
            lineHeight: 1.12,
            opacity: titleReveal,
            transform: `translateY(${(1 - titleReveal) * 16}px)`,
          }}
        >
          火星坐标系
        </div>

        {/* Sage Editorial Rule */}
        <div
          style={{
            width: 300,
            height: 3,
            backgroundColor: COLORS.sage,
            transform: `scaleX(${ruleScale})`,
            transformOrigin: 'left center',
          }}
        />

        {/* Full-Episode Coordinate Knowledge Chain */}
        <div
          style={{
            opacity: chainReveal,
            transform: `translateY(${(1 - chainReveal) * 12}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'nowrap',
            marginTop: 4,
          }}
        >
          <span
            style={{
              padding: '10px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(78, 101, 122, 0.10)',
              border: `2px solid ${COLORS.slateBlue}`,
              fontSize: 32,
              color: COLORS.slateBlue,
              whiteSpace: 'nowrap',
            }}
          >
            WGS-84 / CGCS2000
          </span>
          <span style={{ fontSize: 34, color: COLORS.inkMuted }}>→</span>
          <span
            style={{
              padding: '10px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(197, 139, 42, 0.12)',
              border: `2px solid ${COLORS.amber}`,
              fontSize: 32,
              color: COLORS.ink,
              whiteSpace: 'nowrap',
            }}
          >
            GCJ-02
          </span>
          <span style={{ fontSize: 34, color: COLORS.inkMuted }}>→</span>
          <span
            style={{
              padding: '10px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(184, 74, 57, 0.10)',
              border: `2px solid ${COLORS.brickRed}`,
              fontSize: 32,
              color: COLORS.brickRed,
              whiteSpace: 'nowrap',
            }}
          >
            BD-09
          </span>
        </div>

        {/* Summary Principle Line */}
        <div
          style={{
            opacity: subtitleReveal,
            fontSize: 34,
            color: COLORS.inkMuted,
            lineHeight: 1.45,
          }}
        >
          多频正弦长波加密 · 兼顾空间安全与日常导航
        </div>

        {/* Final 4-second Restrained Callout */}
        <div
          style={{
            marginTop: 18,
            opacity: calloutReveal,
            transform: `translateY(${(1 - calloutReveal) * 12}px)`,
            padding: '14px 34px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.sage}`,
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
            fontSize: 36,
            color: COLORS.ink,
            whiteSpace: 'nowrap',
          }}
        >
          点赞 · 关注 · 我们下期再见
        </div>
      </div>
    </AbsoluteFill>
  );
};
