import React, { useId } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  BORDER_TILE_CORNERS,
  BORDER_TILE_SEAM_PATH,
  BorderMapVisuals,
  worldToScreen,
} from '../../components/BorderMapVisuals';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene2SatelliteSeamProps {
  /** Global timeline time in seconds (`frame / fps`), in [24.57, 29.93]. */
  t: number;
}

const CAMERA_FOCUS_X = 960;
const CAMERA_FOCUS_Y = 540;

export const Scene2SatelliteSeam: React.FC<Scene2SatelliteSeamProps> = ({
  t,
}) => {
  const uid = useId().replace(/:/g, '');
  const seamRevealClipId = `s2-seam-reveal-${uid}`;

  // Top-right pill switches smoothly from 路网视图 -> 卫星影像 (24.65s .. 25.30s)
  const pillProgress = progress(t, 24.65, 25.3, easeInOutCubic);
  // Diagonal reveal wipe sweeps across canvas (24.80s .. 26.15s)
  const satelliteMix = progress(t, 24.8, 26.15, easeInOutCubic);
  // Smooth pullback from 1.32 (exact handoff from Scene 1) to 1.00 to expose the stepped tile mosaic
  const cameraScale = interp(t, 25.35, 27.0, 1.32, 1.0, easeInOutCubic);

  // Stepped tile-seam highlight (26.15s .. 29.90s)
  const seamDrawP = progress(t, 26.15, 27.3, easeOutCubic);
  const seamOpacity = fadeInOut(t, 26.1, 26.65, 29.4, 29.9, easeInOutCubic);

  // Staggered micro-pills identifying the color/exposure mismatch across tiles (26.55s .. 29.45s)
  const pillDomesticOpacity = fadeInOut(t, 26.55, 27.05, 29.0, 29.45, easeInOutCubic);
  const pillCyanOpacity = fadeInOut(t, 26.75, 27.25, 29.0, 29.45, easeInOutCubic);
  const pillGreenOpacity = fadeInOut(t, 26.95, 27.45, 29.0, 29.45, easeInOutCubic);

  // Main callout card anchored safely above subtitle zone (26.35s .. 29.85s)
  const calloutOpacity = fadeInOut(t, 26.35, 26.95, 29.35, 29.85, easeInOutCubic);

  const cornerAnchor = { x: 1295, y: 655 };
  const cornerScreen = worldToScreen(
    cornerAnchor.x,
    cornerAnchor.y,
    cameraScale,
    CAMERA_FOCUS_X,
    CAMERA_FOCUS_Y
  );
  const calloutAnchor = { x: 1555, y: 830 };

  const domesticPillPos = worldToScreen(485, 425, cameraScale, CAMERA_FOCUS_X, CAMERA_FOCUS_Y);
  const cyanPillPos = worldToScreen(1145, 405, cameraScale, CAMERA_FOCUS_X, CAMERA_FOCUS_Y);
  const greenPillPos = worldToScreen(1145, 745, cameraScale, CAMERA_FOCUS_X, CAMERA_FOCUS_Y);

  const microPills = [
    {
      label: '境内影像 · 基准色调',
      dot: COLORS.amber,
      pos: domesticPillPos,
      opacity: pillDomesticOpacity,
    },
    {
      label: '拼接瓦片 A · 泛青发雾',
      dot: '#3D8690',
      pos: cyanPillPos,
      opacity: pillCyanOpacity,
    },
    {
      label: '拼接瓦片 B · 偏暗偏绿',
      dot: '#2A5936',
      pos: greenPillPos,
      opacity: pillGreenOpacity,
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      <BorderMapVisuals
        scale={cameraScale}
        focusX={CAMERA_FOCUS_X}
        focusY={CAMERA_FOCUS_Y}
        satelliteMix={satelliteMix}
        shiftMix={1}
        tileMismatchMix={1}
        referenceCorridorOpacity={0}
        borderOpacity={1}
        providerBadge={{
          label: '国内互联网地图',
          accentColor: COLORS.amber,
          opacity: 1,
        }}
        modePill={{
          visible: true,
          satelliteProgress: pillProgress,
          opacity: 1,
        }}
      >
        {/* Crisp brickRed stepped tile-seam highlight tracing exact rectangular tile boundaries */}
        {seamOpacity > 0.01 && (
          <g opacity={seamOpacity}>
            <defs>
              <clipPath id={seamRevealClipId}>
                <rect
                  x={700}
                  y={-150}
                  width={1200}
                  height={1320 * seamDrawP}
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#${seamRevealClipId})`}>
              <path
                d={BORDER_TILE_SEAM_PATH}
                fill="none"
                stroke="rgba(247, 243, 235, 0.84)"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={BORDER_TILE_SEAM_PATH}
                fill="none"
                stroke={COLORS.brickRed}
                strokeWidth={3.2}
                strokeDasharray="14 10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {BORDER_TILE_CORNERS.map((pt, idx) => (
                <circle
                  key={`tile-corner-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={5.5}
                  fill={COLORS.paper}
                  stroke={COLORS.brickRed}
                  strokeWidth={2.4}
                />
              ))}
            </g>
          </g>
        )}
      </BorderMapVisuals>

      {/* Staggered compact micro-pills calling out tone/exposure differences */}
      {microPills.map(
        (pill) =>
          pill.opacity > 0.01 && (
            <div
              key={pill.label}
              style={{
                position: 'absolute',
                left: pill.pos.x,
                top: pill.pos.y,
                transform: 'translate(-50%, -50%)',
                opacity: pill.opacity,
                pointerEvents: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                padding: '7px 16px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.94)',
                border: '1.5px solid rgba(31, 36, 33, 0.18)',
                boxShadow: '0 6px 18px rgba(31, 36, 33, 0.14)',
                fontSize: 23,
                fontWeight: TYPOGRAPHY.defaultWeight,
                letterSpacing: TYPOGRAPHY.letterSpacing,
                color: COLORS.ink,
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: pill.dot,
                  flexShrink: 0,
                }}
              />
              {pill.label}
            </div>
          )
      )}

      {/* Leader line + concise main callout pointing to the stepped tile corner */}
      {calloutOpacity > 0.01 && (
        <>
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <g opacity={calloutOpacity}>
              <polyline
                points={`${cornerScreen.x},${cornerScreen.y} ${calloutAnchor.x - 185},${calloutAnchor.y - 18} ${calloutAnchor.x},${calloutAnchor.y - 18}`}
                fill="none"
                stroke="rgba(247, 243, 235, 0.85)"
                strokeWidth={5.5}
              />
              <polyline
                points={`${cornerScreen.x},${cornerScreen.y} ${calloutAnchor.x - 185},${calloutAnchor.y - 18} ${calloutAnchor.x},${calloutAnchor.y - 18}`}
                fill="none"
                stroke={COLORS.brickRed}
                strokeWidth={2.8}
              />
              <circle
                cx={cornerScreen.x}
                cy={cornerScreen.y}
                r={6}
                fill={COLORS.paper}
                stroke={COLORS.brickRed}
                strokeWidth={2.8}
              />
            </g>
          </svg>

          <div
            style={{
              position: 'absolute',
              left: calloutAnchor.x,
              top: calloutAnchor.y,
              transform: 'translate(-50%, -50%)',
              opacity: calloutOpacity,
              pointerEvents: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 4,
              padding: '12px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2px solid ${COLORS.brickRed}`,
              boxShadow: '0 10px 28px rgba(31, 36, 33, 0.16)',
              whiteSpace: 'nowrap',
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: TYPOGRAPHY.defaultWeight,
                letterSpacing: TYPOGRAPHY.letterSpacing,
                color: COLORS.brickRed,
              }}
            >
              国界左右影像不一致
            </div>
            <div
              style={{
                fontSize: 21,
                fontWeight: TYPOGRAPHY.defaultWeight,
                letterSpacing: TYPOGRAPHY.letterSpacing,
                color: COLORS.inkMuted,
              }}
            >
              多源瓦片拼接 · 色差与阶梯接缝
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
