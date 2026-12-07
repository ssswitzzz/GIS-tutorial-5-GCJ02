import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MathTex } from '../../components/MathTex';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../config/videoConfig';
import { gcj02ToBd09, wgs84ToGcj02 } from '../../design/gcj02Math';
import {
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  fadeInOut,
  interp,
  progress,
} from '../../design/motion';
import { COLORS, TYPOGRAPHY } from '../../design/tokens';

export interface Scene6BaiduBd09Props {
  /** Local Part 3 timeline time in seconds (`frame / fps`), in [181.50, 208.00]. */
  t: number;
}

const BEIJING_WGS = { lon: 116.4074, lat: 39.9042 };
const BEIJING_GCJ = wgs84ToGcj02(BEIJING_WGS.lon, BEIJING_WGS.lat);
const BEIJING_BD = gcj02ToBd09(BEIJING_GCJ.lon, BEIJING_GCJ.lat);

const COS_LAT = Math.cos((BEIJING_WGS.lat * Math.PI) / 180);
const PX_PER_DEG_LAT = 54000;
const PX_PER_DEG_LON = PX_PER_DEG_LAT * COS_LAT;

const PIN_WGS = { x: 580, y: 730 };
const PIN_GCJ = {
  x: PIN_WGS.x + BEIJING_GCJ.dLon * PX_PER_DEG_LON,
  y: PIN_WGS.y - BEIJING_GCJ.dLat * PX_PER_DEG_LAT,
};
const PIN_BD = {
  x: PIN_GCJ.x + BEIJING_BD.dLon * PX_PER_DEG_LON,
  y: PIN_GCJ.y - BEIJING_BD.dLat * PX_PER_DEG_LAT,
};

const SCRAPER_LANES: ReadonlyArray<{
  yStart: number;
  yHit: number;
  deflectDy: number;
  delay: number;
}> = [
  { yStart: 350, yHit: 395, deflectDy: -72, delay: 202.2 },
  { yStart: 505, yHit: 505, deflectDy: 0, delay: 202.65 },
  { yStart: 660, yHit: 615, deflectDy: 72, delay: 203.1 },
];

export const Scene6BaiduBd09: React.FC<Scene6BaiduBd09Props> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 1. Two-Stage Encryption Relay (181.50s – 192.30s)
  // ---------------------------------------------------------------------------
  const relayOpacity = fadeInOut(
    t,
    181.50,
    182.10,
    191.65,
    192.45,
    easeInOutCubic
  );
  const st1Reveal = progress(t, 181.80, 182.65, easeOutCubic);
  const st2Reveal = progress(t, 183.60, 184.45, easeOutCubic);
  const st3Reveal = progress(t, 186.20, 187.10, easeOutCubic);

  const arrow1Draw = progress(t, 184.30, 185.70, easeInOutCubic);
  const arrow2Draw = progress(t, 186.80, 188.40, easeInOutCubic);
  const relaySummaryOpacity = progress(t, 188.80, 189.70, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 2. Real 3-Pin Beijing Comparison (192.30s – 200.00s)
  // ---------------------------------------------------------------------------
  const pinsOpacity = fadeInOut(
    t,
    191.95,
    192.75,
    199.55,
    200.40,
    easeInOutCubic
  );
  const pinWgsReveal = progress(t, 192.60, 193.30, easeOutQuart);
  const gcjVecDraw = progress(t, 193.35, 194.35, easeInOutCubic);
  const pinGcjReveal = progress(t, 194.10, 194.75, easeOutQuart);
  const bdVecDraw = progress(t, 194.70, 195.75, easeInOutCubic);
  const pinBdReveal = progress(t, 195.35, 195.95, easeOutQuart);
  const pinsAlertOpacity = progress(t, 195.60, 196.20, easeOutCubic);

  // ---------------------------------------------------------------------------
  // 3. Data-Moat Shield Diagram (200.00s – 208.00s, settled by 206.80s)
  // ---------------------------------------------------------------------------
  const moatOpacity = progress(t, 199.90, 200.80, easeInOutCubic);
  const coreReveal = progress(t, 200.60, 201.60, easeOutCubic);
  const shieldArcReveal = progress(t, 201.30, 202.30, easeOutCubic);
  const moatVerdictOpacity = progress(t, 204.40, 205.50, easeOutCubic);

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        color: COLORS.ink,
      }}
    >
      {/* ------------------------------------------------------------------- */}
      {/* 1. Two-Stage Encryption Relay (181.50s – 192.45s)                   */}
      {/* ------------------------------------------------------------------- */}
      {relayOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: relayOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 72,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 48,
              color: COLORS.ink,
            }}
          >
            百度坐标系 · BD-09 二次加密
          </div>

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <defs>
              <marker
                id="bd-arrow-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill={COLORS.amber} />
              </marker>
              <marker
                id="bd-arrow-red"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill={COLORS.brickRed} />
              </marker>
            </defs>

            {/* Arrow 1: WGS-84 -> GCJ-02 */}
            {arrow1Draw > 0.01 && (
              <line
                x1={525}
                y1={460}
                x2={525 + 220 * arrow1Draw}
                y2={460}
                stroke={COLORS.amber}
                strokeWidth={4}
                markerEnd={arrow1Draw > 0.8 ? 'url(#bd-arrow-amber)' : undefined}
              />
            )}

            {/* Arrow 2: GCJ-02 -> BD-09 */}
            {arrow2Draw > 0.01 && (
              <line
                x1={1155}
                y1={460}
                x2={1155 + 220 * arrow2Draw}
                y2={460}
                stroke={COLORS.brickRed}
                strokeWidth={4}
                markerEnd={arrow2Draw > 0.8 ? 'url(#bd-arrow-red)' : undefined}
              />
            )}
          </svg>

          {/* Station 1: WGS-84 */}
          <div
            style={{
              position: 'absolute',
              left: 150,
              top: 335,
              width: 365,
              height: 250,
              opacity: st1Reveal,
              transform: `translateY(${(1 - st1Reveal) * 16}px)`,
              borderRadius: 18,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2.5px solid ${COLORS.slateBlue}`,
              boxShadow: '0 10px 28px rgba(31, 36, 33, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 40, color: COLORS.slateBlue }}>WGS-84</div>
            <div style={{ fontSize: 32, color: COLORS.ink }}>真实地理坐标</div>
            <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
              <MathTex math="(\lambda, \varphi)" />
            </div>
          </div>

          {/* Arrow 1 Pill */}
          {arrow1Draw > 0.25 && (
            <div
              style={{
                position: 'absolute',
                left: 635,
                top: 398,
                transform: 'translateX(-50%)',
                opacity: progress(arrow1Draw, 0.25, 0.85, easeOutCubic),
                fontSize: 30,
                color: COLORS.amber,
                whiteSpace: 'nowrap',
              }}
            >
              一次加密
            </div>
          )}

          {/* Station 2: GCJ-02 */}
          <div
            style={{
              position: 'absolute',
              left: 778,
              top: 335,
              width: 365,
              height: 250,
              opacity: st2Reveal,
              transform: `translateY(${(1 - st2Reveal) * 16}px)`,
              borderRadius: 18,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2.5px solid ${COLORS.amber}`,
              boxShadow: '0 10px 28px rgba(31, 36, 33, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 40, color: COLORS.amber }}>GCJ-02</div>
            <div style={{ fontSize: 32, color: COLORS.ink }}>火星坐标系</div>
            <div style={{ fontSize: 30, color: COLORS.inkMuted }}>
              <MathTex math="(\lambda', \varphi')" />
            </div>
          </div>

          {/* Arrow 2 Pill */}
          {arrow2Draw > 0.25 && (
            <div
              style={{
                position: 'absolute',
                left: 1265,
                top: 398,
                transform: 'translateX(-50%)',
                opacity: progress(arrow2Draw, 0.25, 0.85, easeOutCubic),
                fontSize: 30,
                color: COLORS.brickRed,
                whiteSpace: 'nowrap',
              }}
            >
              二次加密
            </div>
          )}

          {/* Station 3: BD-09 */}
          <div
            style={{
              position: 'absolute',
              left: 1405,
              top: 335,
              width: 365,
              height: 250,
              opacity: st3Reveal,
              transform: `translateY(${(1 - st3Reveal) * 16}px)`,
              borderRadius: 18,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `3px solid ${COLORS.brickRed}`,
              boxShadow: '0 12px 32px rgba(184, 74, 57, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 40, color: COLORS.brickRed }}>BD-09</div>
            <div style={{ fontSize: 32, color: COLORS.ink }}>百度坐标系</div>
            <div style={{ fontSize: 30, color: COLORS.brickRed }}>
              <MathTex math="(\lambda'', \varphi'')" />
            </div>
          </div>

          {/* Bottom summary pill */}
          {relaySummaryOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 710,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: relaySummaryOpacity,
              }}
            >
              <div
                style={{
                  padding: '14px 36px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(184, 74, 57, 0.08)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                在火星坐标系基础上再次加密偏移
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 2. Real 3-Pin Beijing Same-Landmark Comparison (191.95s – 200.40s)  */}
      {/* ------------------------------------------------------------------- */}
      {pinsOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: pinsOpacity,
            pointerEvents: 'none',
          }}
        >
          {/* Header */}
          <div
            style={{
              position: 'absolute',
              top: 56,
              left: 180,
              right: 180,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontSize: 42, color: COLORS.ink }}>
              同一地标（北京实算示例）
            </div>
            {pinsAlertOpacity > 0.01 && (
              <div
                style={{
                  opacity: pinsAlertOpacity,
                  padding: '10px 26px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(184, 74, 57, 0.09)',
                  border: `2px solid ${COLORS.brickRed}`,
                  fontSize: 32,
                  color: COLORS.brickRed,
                }}
              >
                三套坐标互不通用
              </div>
            )}
          </div>

          {/* Paper Grid Map Card */}
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <rect
              x={180}
              y={148}
              width={1560}
              height={720}
              rx={20}
              fill="#FAF6EE"
              stroke="rgba(31, 36, 33, 0.18)"
              strokeWidth={2}
            />

            {/* Coordinate gridlines */}
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={`pv-${i}`}
                x1={290 + i * 120}
                y1={148}
                x2={290 + i * 120}
                y2={868}
                stroke="rgba(31, 36, 33, 0.06)"
                strokeWidth={1.2}
              />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <line
                key={`ph-${i}`}
                x1={180}
                y1={248 + i * 100}
                x2={1740}
                y2={248 + i * 100}
                stroke="rgba(31, 36, 33, 0.06)"
                strokeWidth={1.2}
              />
            ))}

            {/* Offset Vector 1: WGS-84 -> GCJ-02 */}
            {gcjVecDraw > 0.01 && (
              <line
                x1={PIN_WGS.x}
                y1={PIN_WGS.y}
                x2={PIN_WGS.x + (PIN_GCJ.x - PIN_WGS.x) * gcjVecDraw}
                y2={PIN_WGS.y + (PIN_GCJ.y - PIN_WGS.y) * gcjVecDraw}
                stroke={COLORS.amber}
                strokeWidth={4}
                strokeDasharray="10 7"
              />
            )}

            {/* Offset Vector 2: GCJ-02 -> BD-09 */}
            {bdVecDraw > 0.01 && (
              <line
                x1={PIN_GCJ.x}
                y1={PIN_GCJ.y}
                x2={PIN_GCJ.x + (PIN_BD.x - PIN_GCJ.x) * bdVecDraw}
                y2={PIN_GCJ.y + (PIN_BD.y - PIN_GCJ.y) * bdVecDraw}
                stroke={COLORS.brickRed}
                strokeWidth={4}
                strokeDasharray="10 7"
              />
            )}

            {/* 3 Map Pins */}
            {[
              {
                pt: PIN_WGS,
                color: COLORS.slateBlue,
                reveal: pinWgsReveal,
                r: 13,
              },
              {
                pt: PIN_GCJ,
                color: COLORS.amber,
                reveal: pinGcjReveal,
                r: 13,
              },
              {
                pt: PIN_BD,
                color: COLORS.brickRed,
                reveal: pinBdReveal,
                r: 14,
              },
            ].map((pin, idx) =>
              pin.reveal > 0.01 ? (
                <g key={`pin-${idx}`} opacity={pin.reveal}>
                  <circle
                    cx={pin.pt.x}
                    cy={pin.pt.y}
                    r={26 * pin.reveal}
                    fill={pin.color}
                    opacity={0.14}
                  />
                  <circle
                    cx={pin.pt.x}
                    cy={pin.pt.y}
                    r={pin.r}
                    fill={pin.color}
                    stroke={COLORS.paper}
                    strokeWidth={3.5}
                  />
                </g>
              ) : null
            )}
          </svg>

          {/* Pin 1 Label: WGS-84 */}
          {pinWgsReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: PIN_WGS.x - 32,
                top: PIN_WGS.y,
                transform: 'translate(-100%, -50%)',
                opacity: pinWgsReveal,
                padding: '10px 22px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${COLORS.slateBlue}`,
                fontSize: 30,
                color: COLORS.slateBlue,
                whiteSpace: 'nowrap',
              }}
            >
              真实位置 · WGS-84
            </div>
          )}

          {/* Vector 1 Distance Tag */}
          {gcjVecDraw > 0.6 && (
            <div
              style={{
                position: 'absolute',
                left: (PIN_WGS.x + PIN_GCJ.x) / 2 - 40,
                top: (PIN_WGS.y + PIN_GCJ.y) / 2 + 22,
                opacity: progress(gcjVecDraw, 0.6, 1, easeOutCubic),
                fontSize: 30,
                color: COLORS.amber,
              }}
            >
              约 {Math.round(BEIJING_GCJ.offsetMeters)} m
            </div>
          )}

          {/* Pin 2 Label: GCJ-02 */}
          {pinGcjReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: PIN_GCJ.x + 36,
                top: PIN_GCJ.y - 26,
                opacity: pinGcjReveal,
                padding: '10px 22px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2px solid ${COLORS.amber}`,
                fontSize: 30,
                color: COLORS.ink,
                whiteSpace: 'nowrap',
              }}
            >
              高德 / 腾讯 · GCJ-02
            </div>
          )}

          {/* Vector 2 Distance Tag */}
          {bdVecDraw > 0.6 && (
            <div
              style={{
                position: 'absolute',
                left: (PIN_GCJ.x + PIN_BD.x) / 2 - 190,
                top: (PIN_GCJ.y + PIN_BD.y) / 2 - 30,
                opacity: progress(bdVecDraw, 0.6, 1, easeOutCubic),
                fontSize: 30,
                color: COLORS.brickRed,
              }}
            >
              再偏约 {Math.round(BEIJING_BD.offsetMeters)} m
            </div>
          )}

          {/* Pin 3 Label: BD-09 */}
          {pinBdReveal > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: PIN_BD.x + 36,
                top: PIN_BD.y - 34,
                opacity: pinBdReveal,
                padding: '12px 24px',
                borderRadius: 12,
                backgroundColor: 'rgba(247, 243, 235, 0.96)',
                border: `2.5px solid ${COLORS.brickRed}`,
                fontSize: 32,
                color: COLORS.brickRed,
                whiteSpace: 'nowrap',
              }}
            >
              百度地图 · BD-09
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 3. Unidirectional Encryption & Anti-Scraping Gate (199.90s – 208.00s) */}
      {/* ------------------------------------------------------------------- */}
      {moatOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: moatOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 64,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 46,
              color: COLORS.ink,
            }}
          >
            为何再设一层 BD-09 单向加密？
          </div>

          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <defs>
              <marker
                id="bd-moat-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill={COLORS.amber} />
              </marker>
              <marker
                id="bd-moat-red"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill={COLORS.brickRed} />
              </marker>
              <marker
                id="bd-moat-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill={COLORS.inkMuted} />
              </marker>
            </defs>

            {/* Left stepped unidirectional encryption arrows */}
            {coreReveal > 0.05 && (
              <g opacity={coreReveal}>
                {/* WGS-84 (bottom of card y=292) -> GCJ-02 (top of card y=408) */}
                <line
                  x1={470}
                  y1={296}
                  x2={470}
                  y2={296 + 104 * coreReveal}
                  stroke={COLORS.amber}
                  strokeWidth={3.5}
                  markerEnd={coreReveal > 0.7 ? 'url(#bd-moat-amber)' : undefined}
                />
                {/* GCJ-02 (bottom of card y=512) -> BD-09 (top of card y=628) */}
                <line
                  x1={470}
                  y1={516}
                  x2={470}
                  y2={516 + 104 * coreReveal}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.5}
                  markerEnd={coreReveal > 0.7 ? 'url(#bd-moat-red)' : undefined}
                />
              </g>
            )}

            {/* Right: Competitor scrapes public BD-09 ciphertext -> attempts reverse decryption -> blocked */}
            {shieldArcReveal > 0.05 && (
              <g>
                {/* Public BD-09 output -> Competitor scraper */}
                <line
                  x1={695}
                  y1={680}
                  x2={695 + 645 * shieldArcReveal}
                  y2={680}
                  stroke={COLORS.inkMuted}
                  strokeWidth={3}
                  strokeDasharray="9 7"
                  markerEnd={
                    shieldArcReveal > 0.85 ? 'url(#bd-moat-muted)' : undefined
                  }
                />

                {/* Vertical one-way decryption barrier */}
                <line
                  x1={1055}
                  y1={275}
                  x2={1055}
                  y2={580}
                  stroke={COLORS.brickRed}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={shieldArcReveal}
                />
              </g>
            )}

            {/* Reverse decryption probe paths from competitor hitting barrier at x=1055 */}
            {SCRAPER_LANES.map((lane, idx) => {
              const probeP = progress(
                t,
                lane.delay,
                lane.delay + 1.05,
                easeOutCubic
              );
              const bounceP = progress(
                t,
                lane.delay + 1.05,
                lane.delay + 1.85,
                easeOutCubic
              );
              if (probeP <= 0.02) return null;

              const startX = 1350;
              const startY = 615;
              const hitX = 1068;
              const hitY = 345 + idx * 78;
              const curX = interp(probeP, 0, 1, startX, hitX);
              const curY = interp(probeP, 0, 1, startY, hitY);

              return (
                <g key={`rev-${idx}`}>
                  <line
                    x1={startX}
                    y1={startY}
                    x2={curX}
                    y2={curY}
                    stroke={COLORS.brickRed}
                    strokeWidth={2.8}
                    strokeDasharray="7 6"
                    opacity={0.78}
                  />
                  {probeP > 0.9 && (
                    <g opacity={progress(probeP, 0.9, 1, easeOutCubic)}>
                      <circle
                        cx={1055}
                        cy={hitY}
                        r={15}
                        fill={COLORS.paper}
                        stroke={COLORS.brickRed}
                        strokeWidth={2.5}
                      />
                      <text
                        x={1055}
                        y={hitY + 10}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={600}
                        fill={COLORS.brickRed}
                      >
                        ×
                      </text>
                    </g>
                  )}
                  {bounceP > 0.05 && (
                    <line
                      x1={1074}
                      y1={hitY}
                      x2={1074 + 95 * bounceP}
                      y2={hitY + (idx - 1) * 42 * bounceP}
                      stroke={COLORS.brickRed}
                      strokeWidth={2.2}
                      strokeDasharray="5 5"
                      opacity={0.65 * bounceP}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Left Unidirectional Pipeline Cards */}
          {coreReveal > 0.01 && (
            <div style={{ opacity: coreReveal }}>
              {/* Step 1: WGS-84 */}
              <div
                style={{
                  position: 'absolute',
                  left: 250,
                  top: 190,
                  width: 440,
                  height: 102,
                  borderRadius: 16,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2.5px solid ${COLORS.slateBlue}`,
                  boxShadow: '0 8px 22px rgba(31, 36, 33, 0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 28px',
                }}
              >
                <span style={{ fontSize: 34, color: COLORS.slateBlue }}>
                  WGS-84
                </span>
                <span style={{ fontSize: 28, color: COLORS.inkMuted }}>
                  真实 GPS 坐标
                </span>
              </div>

              {/* Pill 1 */}
              <div
                style={{
                  position: 'absolute',
                  left: 505,
                  top: 334,
                  padding: '5px 18px',
                  borderRadius: 999,
                  backgroundColor: COLORS.paper,
                  border: `1.5px solid ${COLORS.amber}`,
                  fontSize: 24,
                  color: COLORS.amber,
                  whiteSpace: 'nowrap',
                }}
              >
                一次单向加密
              </div>

              {/* Step 2: GCJ-02 */}
              <div
                style={{
                  position: 'absolute',
                  left: 250,
                  top: 410,
                  width: 440,
                  height: 102,
                  borderRadius: 16,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2.5px solid ${COLORS.amber}`,
                  boxShadow: '0 8px 22px rgba(31, 36, 33, 0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 28px',
                }}
              >
                <span style={{ fontSize: 34, color: COLORS.amber }}>
                  GCJ-02
                </span>
                <span style={{ fontSize: 28, color: COLORS.inkMuted }}>
                  火星坐标系
                </span>
              </div>

              {/* Pill 2 */}
              <div
                style={{
                  position: 'absolute',
                  left: 505,
                  top: 554,
                  padding: '5px 18px',
                  borderRadius: 999,
                  backgroundColor: COLORS.paper,
                  border: `1.5px solid ${COLORS.brickRed}`,
                  fontSize: 24,
                  color: COLORS.brickRed,
                  whiteSpace: 'nowrap',
                }}
              >
                百度二次单向加密
              </div>

              {/* Step 3: BD-09 */}
              <div
                style={{
                  position: 'absolute',
                  left: 250,
                  top: 630,
                  width: 440,
                  height: 102,
                  borderRadius: 16,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2.5px solid ${COLORS.brickRed}`,
                  boxShadow: '0 8px 22px rgba(31, 36, 33, 0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 28px',
                }}
              >
                <span style={{ fontSize: 34, color: COLORS.brickRed }}>
                  BD-09
                </span>
                <span style={{ fontSize: 28, color: COLORS.inkMuted }}>
                  百度对外展示坐标
                </span>
              </div>
            </div>
          )}

          {/* Scrape path label */}
          {shieldArcReveal > 0.25 && (
            <div
              style={{
                position: 'absolute',
                left: 1020,
                top: 696,
                transform: 'translateX(-50%)',
                opacity: progress(shieldArcReveal, 0.25, 1, easeOutCubic),
                fontSize: 26,
                color: COLORS.inkMuted,
                whiteSpace: 'nowrap',
              }}
            >
              爬取公开 BD-09 密文坐标
            </div>
          )}

          {/* Barrier Label */}
          {shieldArcReveal > 0.2 && (
            <div
              style={{
                position: 'absolute',
                left: 1055,
                top: 214,
                transform: 'translateX(-50%)',
                opacity: progress(shieldArcReveal, 0.2, 1, easeOutCubic),
                padding: '6px 20px',
                borderRadius: 999,
                backgroundColor: COLORS.paper,
                border: `1.8px solid ${COLORS.brickRed}`,
                fontSize: 28,
                color: COLORS.brickRed,
                whiteSpace: 'nowrap',
              }}
            >
              未知加密参数 · 反向解密受阻
            </div>
          )}

          {/* Reverse attempt label */}
          {shieldArcReveal > 0.35 && (
            <div
              style={{
                position: 'absolute',
                left: 1140,
                top: 472,
                opacity: progress(shieldArcReveal, 0.35, 1, easeOutCubic),
                padding: '5px 16px',
                borderRadius: 999,
                backgroundColor: COLORS.paper,
                border: '1.5px solid rgba(184, 74, 57, 0.38)',
                fontSize: 24,
                color: COLORS.brickRed,
                whiteSpace: 'nowrap',
              }}
            >
              尝试逆向还原
            </div>
          )}

          {/* Right External Scraper Box */}
          <div
            style={{
              position: 'absolute',
              left: 1355,
              top: 610,
              width: 340,
              padding: '22px 26px',
              borderRadius: 16,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: '2px solid rgba(31, 36, 33, 0.22)',
              boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 34, color: COLORS.ink }}>外部爬取</div>
            <div style={{ fontSize: 28, color: COLORS.inkMuted, marginTop: 8 }}>
              竞争对手采集
            </div>
          </div>

          {/* Concluding Verdict Pill */}
          {moatVerdictOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                top: 816,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: moatVerdictOpacity,
              }}
            >
              <div
                style={{
                  padding: '13px 36px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(247, 243, 235, 0.96)',
                  border: `2.5px solid ${COLORS.brickRed}`,
                  boxShadow: '0 8px 24px rgba(31, 36, 33, 0.08)',
                  fontSize: 34,
                  color: COLORS.brickRed,
                }}
              >
                单向二次加密 · 提高竞品爬取与复用门槛
              </div>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
