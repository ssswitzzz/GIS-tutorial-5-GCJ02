# GIS 科普第 5 期：火星坐标系 (GCJ-02) 与百度坐标系 (BD-09)

基于 **Remotion**（React + SVG + KaTeX 动画工程）与 **Manim**（3D 数学与遥感配准可视化）构建的视频动画工程源码。

## 目录结构

- `src/compositions/`：4 个独立分段合成（`IntroFilm`、`Part2Film`、`Part3Film`、`Part4Film`）及基础版合成 `Gcj02Film`
- `src/scenes/`：各部分分镜场景组件
- `src/components/`：通用画布与地理可视化组件（`background.tsx`、`BorderMapVisuals.tsx`、`NeighborhoodMap.tsx`、`MathTex.tsx`、`ScaleCanvas.tsx`）
- `src/design/`：GCJ-02/BD-09 转换数学与几何工具（`gcj02Math.ts`、`borderGeometry.ts`、`geodesyGeometry.ts`、`motion.ts`、`tokens.ts`）
- `src/utils/staticAsset.ts`：`public/` 静态资源安全检测，缺省配音或视频素材时仍可正常预览/渲染
- `manim/`：3 段嵌入式 Manim 3D 场景源码（`sine_surface_scene.py`、`part4_satellite_stack.py`、`part4_elevation_residual.py`）
- `scripts/render-manim.mjs`：一键渲染全部 Manim 3D 片段至 `public/video/`

## 环境准备

需要 **Node.js**（18+）、**uv**（Python 包与虚拟环境管理）及 **FFmpeg**（Manim 与 Remotion 渲染依赖）：

```bash
npm install
uv sync
```

## 1. 生成内嵌 Manim 3D 片段

Part 3 与 Part 4 内嵌了 3 段预先渲染的 Manim 1080p60 视频片段。克隆代码仓库后请先运行：

```bash
npm run render:manim
```

脚本会自动渲染并将以下 3 个文件拷贝到 `public/video/`：
- `manim_sine_surface_1080p60.mp4`
- `manim_part4_satellite_1080p60.mp4`
- `manim_part4_elevation_1080p60.mp4`

## 2. 配音文件说明（可选）

原始配音 `.wav` 文件已从 Git 仓库排除。若需要带旁白渲染，可将 4 段配音放入 `public/audio/`：
- `public/audio/intro_voiceover.wav`
- `public/audio/part2_voiceover.wav`
- `public/audio/part3_voiceover.wav`
- `public/audio/part4_voiceover.wav`

未放置配音文件时，程序会自动跳过 `<Audio>`，所有画面动画仍可正常渲染。

## 3. 预览与渲染视频

启动 Remotion Studio 实时预览：

```bash
npm run studio
```

导出 1080p60 成片：

```bash
npx remotion render src/index.ts Intro1080p60 out/intro_1080p60.mp4
npx remotion render src/index.ts Part2-1080p60 out/part2_1080p60.mp4
npx remotion render src/index.ts Part3-1080p60 out/part3_1080p60.mp4
npx remotion render src/index.ts Part4-1080p60 out/part4_1080p60.mp4
```

如需导出 **4K 60fps**（与 `remotion.config.ts` 中的 `yuv420p` + `bt709` 色彩配置配合），增加 `--scale=2 --crf=16`：

```bash
npx remotion render src/index.ts Intro1080p60 out/intro_4k60.mp4 --scale=2 --crf=16
npx remotion render src/index.ts Part2-1080p60 out/part2_4k60.mp4 --scale=2 --crf=16
npx remotion render src/index.ts Part3-1080p60 out/part3_4k60.mp4 --scale=2 --crf=16
npx remotion render src/index.ts Part4-1080p60 out/part4_4k60.mp4 --scale=2 --crf=16
```
