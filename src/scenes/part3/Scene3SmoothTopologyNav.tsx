import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NeighborhoodMap } from '../../components/NeighborhoodMap';
import {
  easeInOutCubic,
  easeOutCubic,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene3SmoothTopologyNavProps {
  /** Local Part 3 time in seconds (`frame / fps`), in [87.6, 120.75]. */
  t: number;
}

export const Scene3SmoothTopologyNav: React.FC<
  Scene3SmoothTopologyNavProps
> = ({ t }) => {
  const sceneExit = 1 - progress(t, 120.15, 120.72, easeInOutCubic);

  // 87.60 -> 93.00s: Chaos heals smoothly back to ordered streets (exact 1:1 start with Scene 3B)
  const chaosMix = 1 - progress(t, 88.0, 93.0, easeInOutCubic);

  // 93.00 -> 96.00s: Introduce smooth locally coherent GCJ-02 sinusoidal perturbation
  const smoothP = progress(t, 93.0, 96.0, easeInOutCubic);
  const smoothShift = {
    dx: 36 * smoothP,
    dy: -20 * smoothP,
  };
  const smoothWaveMix = 1.0 * smoothP;

  // Arrow mode switches only after chaosMix reaches 0 (where random arrows shrink to <4px)
  const arrowMode = t < 93.02 ? 'random' : 'smooth';

  // 100.50 -> 115.50s: Phone GPS sync-shifts onto displayed road and drives smoothly
  const showGpsDot = t >= 100.5;
  const gpsShiftMix = progress(t, 103.5, 106.8, easeInOutCubic);
  const navProgress = interp(t, 106.8, 115.5, 0.42, 0.92, easeInOutCubic);

  // Header & status panel opacities
  const headerOpacity = fadeInOut(
    t,
    88.2,
    89.0,
    120.1,
    120.7,
    easeInOutCubic
  );
  const statusCardOpacity =
    progress(t, 101.0, 101.9, easeOutCubic) * sceneExit;

  let headerText = '收敛至局部平缓偏移 · 保住拓扑关系';
  let headerColor: string = COLORS.sage;
  if (t >= 114.2) {
    headerText = '显示坐标 ≠ 真实坐标 · 达成加密目的';
    headerColor = COLORS.brickRed;
  } else if (t >= 100.5) {
    headerText = '手机 GPS 同步偏转 · 导航体验不受影响';
    headerColor = COLORS.sage;
  }

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* Top Editorial Banner */}
      {headerOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 46,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: headerOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(247, 243, 235, 0.95)',
              border: `1.5px solid ${headerColor}`,
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: headerColor,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: headerColor,
              }}
            />
            {headerText}
          </div>
        </div>
      )}

      {/* NeighborhoodMap (starts 1:1 with end of Scene 3B at t = 87.60s) */}
      <NeighborhoodMap
        opacity={sceneExit}
        chaosMix={chaosMix}
        smoothShift={smoothShift}
        smoothWaveMix={smoothWaveMix}
        foldMix={0}
        showTrueGhost={true}
        showOffsetArrows={true}
        arrowMode={arrowMode}
        navProgress={navProgress}
        showGpsDot={showGpsDot}
        gpsShiftMix={gpsShiftMix}
        showMallFlipCallout={true}
        showOverpassBadge={true}
      />

      {/* Top-right GPS & Coordinate Encryption Status Card (101.0s .. 120.7s) */}
      {statusCardOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 1365,
            top: 175,
            width: 365,
            opacity: statusCardOpacity,
            padding: '16px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${t >= 114.2 ? COLORS.brickRed : COLORS.sage}`,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.10)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.slateBlue,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                border: `2.5px dashed ${COLORS.slateBlue}`,
                flexShrink: 0,
              }}
            />
            WGS-84 真实定位
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: t >= 106.5 ? COLORS.sage : COLORS.inkMuted,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: t >= 106.5 ? COLORS.sage : COLORS.amber,
                flexShrink: 0,
              }}
            />
            {gpsShiftMix < 0.85 ? '正在施加同向偏转…' : 'GCJ-02 同步匹配路网'}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
