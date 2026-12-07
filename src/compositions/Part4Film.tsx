import React from 'react';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/noto-serif-sc/700.css';
import 'katex/dist/katex.min.css';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PaperBackground } from '../components/background';
import { ScaleCanvas } from '../components/ScaleCanvas';
import { PART4_CONFIG, PART4_TIMELINE } from '../config/videoConfig';
import { hasPublicFile } from '../utils/staticAsset';
import { Scene1CallbackExplained } from '../scenes/part4/Scene1CallbackExplained';
import { Scene2CostAndRegulations } from '../scenes/part4/Scene2CostAndRegulations';
import { Scene3ResidualElevationAndInertia } from '../scenes/part4/Scene3ResidualElevationAndInertia';
import { Scene4DualTrackAndBalance } from '../scenes/part4/Scene4DualTrackAndBalance';
import { Scene5Outro } from '../scenes/part4/Scene5Outro';

export const Part4Film: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill>
      {hasPublicFile(PART4_CONFIG.audioFile) && (
        <Audio src={staticFile(PART4_CONFIG.audioFile)} />
      )}
      <ScaleCanvas>
        <PaperBackground>
          <svg
            width={0}
            height={0}
            aria-hidden="true"
            style={{ position: 'absolute', pointerEvents: 'none' }}
          >
            <defs>
              {/* Maps Manim warm-paper (#F7F3EB) background cleanly to #FFFFFF for multiply blending */}
              <filter id="manim-paper-key">
                <feColorMatrix
                  type="matrix"
                  values="1.0324 0 0 0 0  0 1.0494 0 0 0  0 0 1.0851 0 0  0 0 0 1 0"
                />
              </filter>
            </defs>
          </svg>
          {t < PART4_TIMELINE.scene1End && <Scene1CallbackExplained t={t} />}
          {t >= PART4_TIMELINE.scene2Start && t < PART4_TIMELINE.scene2End && (
            <Scene2CostAndRegulations t={t} />
          )}
          {t >= PART4_TIMELINE.scene3Start && t < PART4_TIMELINE.scene3End && (
            <Scene3ResidualElevationAndInertia t={t} />
          )}
          {t >= PART4_TIMELINE.scene4Start && t < PART4_TIMELINE.scene4End && (
            <Scene4DualTrackAndBalance t={t} />
          )}
          {t >= PART4_TIMELINE.scene5Start && <Scene5Outro t={t} />}
        </PaperBackground>
      </ScaleCanvas>
    </AbsoluteFill>
  );
};
