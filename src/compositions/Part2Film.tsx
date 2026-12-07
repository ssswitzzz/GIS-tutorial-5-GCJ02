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
import { PART2_CONFIG, PART2_TIMELINE } from '../config/videoConfig';
import { hasPublicFile } from '../utils/staticAsset';
import { Scene1EarthApproximation } from '../scenes/part2/Scene1EarthApproximation';
import { Scene2GcjEncryptionPipeline } from '../scenes/part2/Scene2GcjEncryptionPipeline';
import { Scene3Cgcs2000Comparison } from '../scenes/part2/Scene3Cgcs2000Comparison';

export const Part2Film: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill>
      {hasPublicFile(PART2_CONFIG.audioFile) && (
        <Audio src={staticFile(PART2_CONFIG.audioFile)} />
      )}
      <ScaleCanvas>
        <PaperBackground>
          {t < PART2_TIMELINE.scene1End && <Scene1EarthApproximation t={t} />}
          {t >= PART2_TIMELINE.scene2Start && t < PART2_TIMELINE.scene2End && (
            <Scene2GcjEncryptionPipeline t={t} />
          )}
          {t >= PART2_TIMELINE.scene3Start && (
            <Scene3Cgcs2000Comparison t={t} />
          )}
        </PaperBackground>
      </ScaleCanvas>
    </AbsoluteFill>
  );
};
