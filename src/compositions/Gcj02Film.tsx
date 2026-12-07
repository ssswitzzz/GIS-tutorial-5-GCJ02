import React from 'react';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/noto-serif-sc/700.css';
import 'katex/dist/katex.min.css';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { PaperBackground } from '../components/PaperBackground';
import { COLORS, TYPOGRAPHY } from '../design/tokens';

export const Gcj02Film: React.FC = () => {
  const frame = useCurrentFrame();

  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleOffsetY = interpolate(frame, [0, 30], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ruleScaleX = interpolate(frame, [12, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subtitleOpacity = interpolate(frame, [24, 54], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <PaperBackground>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          fontFamily: TYPOGRAPHY.serifFamily,
          color: COLORS.ink,
          letterSpacing: TYPOGRAPHY.letterSpacing,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: TYPOGRAPHY.heroTitle,
              fontWeight: TYPOGRAPHY.defaultWeight,
              lineHeight: 1.15,
              opacity: titleOpacity,
              transform: `translateY(${titleOffsetY}px)`,
            }}
          >
            火星坐标系
          </h1>
          <div
            style={{
              width: 240,
              height: 2,
              backgroundColor: COLORS.sage,
              transform: `scaleX(${ruleScaleX})`,
              transformOrigin: 'center',
            }}
          />
          <p
            style={{
              margin: 0,
              fontSize: TYPOGRAPHY.sectionTitle,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
              lineHeight: 1.3,
              opacity: subtitleOpacity,
            }}
          >
            GCJ-02 与国内地图偏移原理
          </p>
        </div>
      </AbsoluteFill>
    </PaperBackground>
  );
};
