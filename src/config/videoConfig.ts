export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 60,
  audioDurationSec: 519.321438,
  srtEndSec: 518.5,
  durationInFrames: Math.ceil(519.321438 * 60),
  compositionId: 'Gcj02Film',
} as const;

export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1080;
export const INTRO_DURATION_SEC = 79;

export const INTRO_TIMELINE = {
  act1Start: 0,
  act1End: 24.57,
  act2Start: 24.57,
  act2End: 29.93,
  act3Start: 29.93,
  act3End: 53.39,
  act4Start: 53.39,
  act4End: 79.0,
} as const;

export const INTRO_PREVIEW_CONFIG = {
  id: 'IntroPreview720p30',
  width: 1280,
  height: 720,
  fps: 30,
  durationInFrames: INTRO_DURATION_SEC * 30,
} as const;

export const INTRO_FINAL_CONFIG = {
  id: 'Intro1080p60',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: INTRO_DURATION_SEC * 60,
} as const;

export const INTRO_CONFIG = {
  designWidth: DESIGN_WIDTH,
  designHeight: DESIGN_HEIGHT,
  durationSec: INTRO_DURATION_SEC,
  audioFile: 'audio/intro_voiceover.wav',
  subtitleSafeTopY: 950,
  timeline: INTRO_TIMELINE,
  preview: INTRO_PREVIEW_CONFIG,
  final: INTRO_FINAL_CONFIG,
} as const;

export const PART2_DURATION_SEC = 61.7;

export const PART2_TIMELINE = {
  scene1Start: 0,
  scene1End: 19.2,
  scene2Start: 19.2,
  scene2End: 39.1,
  scene3Start: 39.1,
  scene3End: 61.7,
} as const;

export const PART2_PREVIEW_CONFIG = {
  id: 'Part2Preview720p30',
  width: 1280,
  height: 720,
  fps: 30,
  durationInFrames: 1851,
} as const;

export const PART2_FINAL_CONFIG = {
  id: 'Part2-1080p60',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 3702,
} as const;

export const PART2_CONFIG = {
  audioFile: 'audio/part2_voiceover.wav',
  durationSec: PART2_DURATION_SEC,
  timeline: PART2_TIMELINE,
  preview: PART2_PREVIEW_CONFIG,
  final: PART2_FINAL_CONFIG,
} as const;

export const PART3_DURATION_SEC = 208.0;

export const PART3_TIMELINE = {
  scene1Start: 0,
  scene1End: 55.55,
  scene2Start: 55.55,
  scene2End: 87.6,
  scene3Start: 87.6,
  scene3End: 120.75,
  scene4Start: 120.75,
  scene4End: 153.2,
  scene5Start: 153.2,
  scene5End: 181.5,
  scene6Start: 181.5,
  scene6End: 208.0,
} as const;

export const PART3_PREVIEW_CONFIG = {
  id: 'Part3Preview720p30',
  width: 1280,
  height: 720,
  fps: 30,
  durationInFrames: 6240,
} as const;

export const PART3_FINAL_CONFIG = {
  id: 'Part3-1080p60',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 12480,
} as const;

export const PART3_CONFIG = {
  audioFile: 'audio/part3_voiceover.wav',
  manimClipFile: 'video/manim_sine_surface_1080p60.mp4',
  manimStartGlobalSec: 136.0,
  manimDurationSec: 17.2,
  durationSec: PART3_DURATION_SEC,
  timeline: PART3_TIMELINE,
  preview: PART3_PREVIEW_CONFIG,
  final: PART3_FINAL_CONFIG,
} as const;

export const PART4_DURATION_SEC = 170.7;

export const PART4_TIMELINE = {
  scene1Start: 0,
  scene1End: 51.6,
  scene2Start: 51.6,
  scene2End: 88.2,
  scene3Start: 88.2,
  scene3End: 131.8,
  scene4Start: 131.8,
  scene4End: 159.3,
  scene5Start: 159.3,
  scene5End: 170.7,
} as const;

export const PART4_PREVIEW_CONFIG = {
  id: 'Part4Preview720p30',
  width: 1280,
  height: 720,
  fps: 30,
  durationInFrames: 5121,
} as const;

export const PART4_FINAL_CONFIG = {
  id: 'Part4-1080p60',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 10242,
} as const;

export const PART4_CONFIG = {
  audioFile: 'audio/part4_voiceover.wav',
  manimSatelliteClip: 'video/manim_part4_satellite_1080p60.mp4',
  manimSatelliteStartSec: 5.3,
  manimSatelliteDurationSec: 40.5,
  manimElevationClip: 'video/manim_part4_elevation_1080p60.mp4',
  manimElevationStartSec: 88.2,
  manimElevationDurationSec: 17.6,
  durationSec: PART4_DURATION_SEC,
  timeline: PART4_TIMELINE,
  preview: PART4_PREVIEW_CONFIG,
  final: PART4_FINAL_CONFIG,
} as const;
