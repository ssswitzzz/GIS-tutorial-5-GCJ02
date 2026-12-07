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
import { PART3_CONFIG, PART3_TIMELINE } from '../config/videoConfig';
import { hasPublicFile } from '../utils/staticAsset';
import { Scene1UniformShiftVsWarp } from '../scenes/part3/Scene1UniformShiftVsWarp';
import { Scene2RandomVsTopology } from '../scenes/part3/Scene2RandomVsTopology';
import { Scene3SmoothTopologyNav } from '../scenes/part3/Scene3SmoothTopologyNav';
import { Scene4ManimSineSurface } from '../scenes/part3/Scene4ManimSineSurface';
import { Scene5WavelengthTopology } from '../scenes/part3/Scene5WavelengthTopology';
import { Scene6BaiduBd09 } from '../scenes/part3/Scene6BaiduBd09';

export const Part3Film: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill>
      {hasPublicFile(PART3_CONFIG.audioFile) && (
        <Audio src={staticFile(PART3_CONFIG.audioFile)} />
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
          {t < PART3_TIMELINE.scene1End && <Scene1UniformShiftVsWarp t={t} />}
          {t >= PART3_TIMELINE.scene2Start && t < PART3_TIMELINE.scene2End && (
            <Scene2RandomVsTopology t={t} />
          )}
          {t >= PART3_TIMELINE.scene3Start && t < PART3_TIMELINE.scene3End && (
            <Scene3SmoothTopologyNav t={t} />
          )}
          {t >= PART3_TIMELINE.scene4Start && t < PART3_TIMELINE.scene4End && (
            <Scene4ManimSineSurface t={t} />
          )}
          {t >= PART3_TIMELINE.scene5Start && t < PART3_TIMELINE.scene5End && (
            <Scene5WavelengthTopology t={t} />
          )}
          {t >= PART3_TIMELINE.scene6Start && <Scene6BaiduBd09 t={t} />}
        </PaperBackground>
      </ScaleCanvas>
    </AbsoluteFill>
  );
};
