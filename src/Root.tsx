import React from 'react';
import { Composition } from 'remotion';
import {
  INTRO_FINAL_CONFIG,
  INTRO_PREVIEW_CONFIG,
  PART2_FINAL_CONFIG,
  PART2_PREVIEW_CONFIG,
  PART3_FINAL_CONFIG,
  PART3_PREVIEW_CONFIG,
  PART4_FINAL_CONFIG,
  PART4_PREVIEW_CONFIG,
  VIDEO_CONFIG,
} from './config/videoConfig';
import { Gcj02Film } from './compositions/Gcj02Film';
import { IntroFilm } from './compositions/IntroFilm';
import { Part2Film } from './compositions/Part2Film';
import { Part3Film } from './compositions/Part3Film';
import { Part4Film } from './compositions/Part4Film';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={INTRO_PREVIEW_CONFIG.id}
        component={IntroFilm}
        durationInFrames={INTRO_PREVIEW_CONFIG.durationInFrames}
        fps={INTRO_PREVIEW_CONFIG.fps}
        width={INTRO_PREVIEW_CONFIG.width}
        height={INTRO_PREVIEW_CONFIG.height}
      />
      <Composition
        id={INTRO_FINAL_CONFIG.id}
        component={IntroFilm}
        durationInFrames={INTRO_FINAL_CONFIG.durationInFrames}
        fps={INTRO_FINAL_CONFIG.fps}
        width={INTRO_FINAL_CONFIG.width}
        height={INTRO_FINAL_CONFIG.height}
      />
      <Composition
        id={PART2_PREVIEW_CONFIG.id}
        component={Part2Film}
        durationInFrames={PART2_PREVIEW_CONFIG.durationInFrames}
        fps={PART2_PREVIEW_CONFIG.fps}
        width={PART2_PREVIEW_CONFIG.width}
        height={PART2_PREVIEW_CONFIG.height}
      />
      <Composition
        id={PART2_FINAL_CONFIG.id}
        component={Part2Film}
        durationInFrames={PART2_FINAL_CONFIG.durationInFrames}
        fps={PART2_FINAL_CONFIG.fps}
        width={PART2_FINAL_CONFIG.width}
        height={PART2_FINAL_CONFIG.height}
      />
      <Composition
        id={PART3_PREVIEW_CONFIG.id}
        component={Part3Film}
        durationInFrames={PART3_PREVIEW_CONFIG.durationInFrames}
        fps={PART3_PREVIEW_CONFIG.fps}
        width={PART3_PREVIEW_CONFIG.width}
        height={PART3_PREVIEW_CONFIG.height}
      />
      <Composition
        id={PART3_FINAL_CONFIG.id}
        component={Part3Film}
        durationInFrames={PART3_FINAL_CONFIG.durationInFrames}
        fps={PART3_FINAL_CONFIG.fps}
        width={PART3_FINAL_CONFIG.width}
        height={PART3_FINAL_CONFIG.height}
      />
      <Composition
        id={PART4_PREVIEW_CONFIG.id}
        component={Part4Film}
        durationInFrames={PART4_PREVIEW_CONFIG.durationInFrames}
        fps={PART4_PREVIEW_CONFIG.fps}
        width={PART4_PREVIEW_CONFIG.width}
        height={PART4_PREVIEW_CONFIG.height}
      />
      <Composition
        id={PART4_FINAL_CONFIG.id}
        component={Part4Film}
        durationInFrames={PART4_FINAL_CONFIG.durationInFrames}
        fps={PART4_FINAL_CONFIG.fps}
        width={PART4_FINAL_CONFIG.width}
        height={PART4_FINAL_CONFIG.height}
      />
      <Composition
        id={VIDEO_CONFIG.compositionId}
        component={Gcj02Film}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
