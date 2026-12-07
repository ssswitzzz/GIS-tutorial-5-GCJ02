import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_VIDEO_DIR = path.join(ROOT_DIR, 'public', 'video');

const MANIM_SCENES = [
  {
    script: 'manim/sine_surface_scene.py',
    moduleName: 'sine_surface_scene',
    className: 'SineSuperposition3D',
    outputFile: 'manim_sine_surface_1080p60.mp4',
  },
  {
    script: 'manim/part4_satellite_stack.py',
    moduleName: 'part4_satellite_stack',
    className: 'SatelliteResample3D',
    outputFile: 'manim_part4_satellite_1080p60.mp4',
  },
  {
    script: 'manim/part4_elevation_residual.py',
    moduleName: 'part4_elevation_residual',
    className: 'ResidualAndElevation3D',
    outputFile: 'manim_part4_elevation_1080p60.mp4',
  },
];

mkdirSync(PUBLIC_VIDEO_DIR, { recursive: true });

for (const scene of MANIM_SCENES) {
  console.log(`\n==> Rendering ${scene.className} (${scene.script}) at 1080p60...`);
  execFileSync(
    'uv',
    ['run', 'manim', '-qh', scene.script, scene.className],
    { cwd: ROOT_DIR, stdio: 'inherit', shell: process.platform === 'win32' }
  );

  const renderedPath = path.join(
    ROOT_DIR,
    'media',
    'videos',
    scene.moduleName,
    '1080p60',
    `${scene.className}.mp4`
  );
  const targetPath = path.join(PUBLIC_VIDEO_DIR, scene.outputFile);
  copyFileSync(renderedPath, targetPath);
  console.log(`==> Copied to ${path.relative(ROOT_DIR, targetPath)}`);
}

console.log('\nAll Manim 3D clips rendered and placed in public/video/.');
