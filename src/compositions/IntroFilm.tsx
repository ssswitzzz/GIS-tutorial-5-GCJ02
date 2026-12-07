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
import { PaperBackground } from '../components/PaperBackground';
import { ScaleCanvas } from '../components/ScaleCanvas';
import { INTRO_CONFIG, INTRO_TIMELINE } from '../config/videoConfig';
import { hasPublicFile } from '../utils/staticAsset';
import { Scene1BorderRoadGap } from '../scenes/intro/Scene1BorderRoadGap';
import { Scene2SatelliteSeam } from '../scenes/intro/Scene2SatelliteSeam';
import { Scene3GoogleOffset } from '../scenes/intro/Scene3GoogleOffset';
import { Scene4CoordReveal } from '../scenes/intro/Scene4CoordReveal';

export const IntroFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill>
      {hasPublicFile(INTRO_CONFIG.audioFile) && (
        <Audio src={staticFile(INTRO_CONFIG.audioFile)} />
      )}
      <ScaleCanvas>
        <PaperBackground>
          {t < INTRO_TIMELINE.act1End && <Scene1BorderRoadGap t={t} />}
          {t >= INTRO_TIMELINE.act2Start && t < INTRO_TIMELINE.act2End && (
            <Scene2SatelliteSeam t={t} />
          )}
          {t >= INTRO_TIMELINE.act3Start && t < INTRO_TIMELINE.act3End && (
            <Scene3GoogleOffset t={t} />
          )}
          {t >= INTRO_TIMELINE.act4Start && <Scene4CoordReveal t={t} />}
        </PaperBackground>
      </ScaleCanvas>
    </AbsoluteFill>
  );
};
