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

export interface Scene2RandomVsTopologyProps {
  /** Local Part 3 time in seconds (`frame / fps`), in [55.55, 87.6]. */
  t: number;
}

export const Scene2RandomVsTopology: React.FC<Scene2RandomVsTopologyProps> = ({
  t,
}) => {
  // 55.55 - 58.40s: Opening inquiry before map appears
  const questionOpacity = fadeInOut(
    t,
    55.58,
    56.10,
    57.5,
    58.35,
    easeInOutCubic
  );

  // NeighborhoodMap enters cleanly by 59.2s and stays at opacity 1 through 87.60s handoff
  const mapOpacity = progress(t, 58.0, 59.2, easeOutCubic);
  const chaosMix = progress(t, 68.2, 74.0, easeInOutCubic);
  const navProgress = interp(t, 58.5, 68.0, 0.15, 0.42, easeInOutCubic);

  // Top header fades out gently before 87.60s so Scene 3C takes over smoothly
  const headerOpacity = fadeInOut(
    t,
    58.3,
    59.1,
    86.6,
    87.45,
    easeInOutCubic
  );

  // Navigation diagnostic readout panel in top-right open area of map (77.5s .. 87.0s)
  const navDiagOpacity = fadeInOut(
    t,
    77.5,
    78.4,
    86.2,
    87.0,
    easeInOutCubic
  );

  const headerText =
    chaosMix < 0.15
      ? '正常路网 · 相对位置与拓扑关系清晰'
      : t < 78.5
        ? '若每个点随机偏移 → 笔直马路变成一团乱麻'
        : '拓扑关系彻底破坏 · 地图完全无法使用';

  const headerAccent = chaosMix < 0.15 ? COLORS.sage : COLORS.brickRed;

  return (
    <AbsoluteFill style={{ fontFamily: TYPOGRAPHY.serifFamily }}>
      {/* Opening Inquiry */}
      {questionOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            opacity: questionOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 72,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            为什么不直接给每个点随机偏移？
          </div>
          <div
            style={{
              width: 220,
              height: 3,
              backgroundColor: COLORS.amber,
            }}
          />
        </div>
      )}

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
              border: `1.5px solid ${headerAccent}`,
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
              fontSize: 34,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: headerAccent,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: headerAccent,
              }}
            />
            {headerText}
          </div>
        </div>
      )}

      {/* NeighborhoodMap (at t = 87.60s matches Scene 3C props 1:1) */}
      {mapOpacity > 0.01 && (
        <NeighborhoodMap
          opacity={mapOpacity}
          chaosMix={chaosMix}
          smoothShift={{ dx: 0, dy: 0 }}
          smoothWaveMix={0}
          foldMix={0}
          showTrueGhost={t >= 68.5}
          showOffsetArrows={t >= 68.8}
          arrowMode="random"
          navProgress={navProgress}
          showGpsDot={false}
          gpsShiftMix={0}
          showMallFlipCallout={true}
          showOverpassBadge={true}
        />
      )}

      {/* Compact Navigation Chaos Readout Panel (top-right clear area inside map) */}
      {navDiagOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 1380,
            top: 175,
            width: 345,
            opacity: navDiagOpacity,
            padding: '16px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2px solid ${COLORS.brickRed}`,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.10)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.brickRed,
            }}
          >
            导航计算异常
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.ink,
            }}
          >
            距离：失真跳变
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: TYPOGRAPHY.defaultWeight,
              color: COLORS.inkMuted,
            }}
          >
            转弯角：无法识别
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
