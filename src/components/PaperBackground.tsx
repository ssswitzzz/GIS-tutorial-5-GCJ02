import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COLORS } from '../design/tokens';

export const PaperBackground: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.paper,
        backgroundImage: `radial-gradient(circle at 50% 45%, ${COLORS.paper} 0%, ${COLORS.paperEdge} 100%)`,
        overflow: 'hidden',
      }}
    >
      <svg
        aria-hidden="true"
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.04,
          pointerEvents: 'none',
        }}
      >
        <filter id="paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves={3}
            seed={7}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-grain)" />
      </svg>
      {children}
    </AbsoluteFill>
  );
};
