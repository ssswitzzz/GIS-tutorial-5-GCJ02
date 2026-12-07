import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  BorderMapVisuals,
  getBorderStopPoints,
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

export interface Scene3GoogleOffsetProps {
  /** Global timeline time in seconds (`frame / fps`), in [29.93, 53.39]. */
  t: number;
}

const BORDER_SCALE = 1.00;
const BORDER_FOCUS_X = 960;
const BORDER_FOCUS_Y = 540;

const VECTOR_OFFSET_DX = 110;
const VECTOR_OFFSET_DY = -78;

interface OffsetVectorPair {
  id: string;
  satX: number;
  satY: number;
  delaySec: number;
}

const OFFSET_PAIRS: readonly OffsetVectorPair[] = [
  { id: 'bridge', satX: 915, satY: 585, delaySec: 47.9 },
  { id: 'overpass', satX: 860, satY: 420, delaySec: 48.25 },
  { id: 'stadium', satX: 430, satY: 415, delaySec: 48.6 },
  { id: 'avenue', satX: 1380, satY: 420, delaySec: 48.95 },
  { id: 'south', satX: 975, satY: 730, delaySec: 49.3 },
];

const URBAN_BLOCKS: ReadonlyArray<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  rot?: number;
}> = [
  // North-central blocks (sliced by shifted E-W vector avenue y = 342)
  { x: 640, y: 230, w: 86, h: 48, fill: '#C5BBA5' },
  { x: 745, y: 235, w: 68, h: 44, fill: '#BCB19A' },
  { x: 945, y: 295, w: 82, h: 52, fill: '#C8BEA8' },
  { x: 1045, y: 292, w: 92, h: 48, fill: '#BEB39C' },
  { x: 1165, y: 298, w: 76, h: 46, fill: '#C5BBA5' },
  { x: 1270, y: 288, w: 64, h: 54, fill: '#B7AC96' },
  // East residential district (sliced by shifted avenues)
  { x: 1455, y: 270, w: 88, h: 52, fill: '#C5BBA5' },
  { x: 1565, y: 275, w: 76, h: 48, fill: '#BCB19A' },
  { x: 1480, y: 465, w: 94, h: 48, fill: '#C7BDA7' },
  { x: 1600, y: 175, w: 78, h: 46, fill: '#BAB099' },
  // West & South urban blocks
  { x: 190, y: 270, w: 84, h: 48, fill: '#C4BAA4' },
  { x: 205, y: 340, w: 72, h: 54, fill: '#BBB09A' },
  { x: 350, y: 695, w: 96, h: 52, fill: '#C7BDA7' },
  { x: 470, y: 685, w: 82, h: 56, fill: '#BCB19A' },
  { x: 620, y: 715, w: 90, h: 48, fill: '#C4BAA4' },
  { x: 745, y: 725, w: 78, h: 48, fill: '#B8AD97' },
  { x: 1120, y: 675, w: 84, h: 52, fill: '#C5BBA5' },
];

const PARK_TREES: ReadonlyArray<{ x: number; y: number; r: number; tone: string }> = [
  { x: 1035, y: 495, r: 22, tone: '#6E856B' },
  { x: 1068, y: 482, r: 19, tone: '#7D9277' },
  { x: 1102, y: 500, r: 24, tone: '#657C63' },
  { x: 1142, y: 486, r: 21, tone: '#778C72' },
  { x: 1178, y: 498, r: 18, tone: '#6C8369' },
  { x: 625, y: 492, r: 20, tone: '#6F866C' },
  { x: 660, y: 480, r: 23, tone: '#7B9076' },
  { x: 698, y: 494, r: 18, tone: '#667E64' },
  { x: 265, y: 510, r: 22, tone: '#6E856B' },
  { x: 300, y: 495, r: 25, tone: '#798E74' },
];

const RIVER_CURVE =
  'M -480 825 C -240 770, -160 755, -80 735 C 240 660, 480 560, 760 582 C 940 594, 1120 578, 1340 462 C 1540 356, 1780 328, 2450 290';

const EW_AVENUE =
  'M -480 420 L 2450 420';

const NS_AVENUE_BRIDGE =
  'M 785 -60 L 860 420 L 915 585 L 975 730 L 1035 1140';

const EAST_RING_ROAD =
  'M 1310 -60 L 1380 420 L 1425 760 L 1460 1140';

const WEST_AVENUE =
  'M 580 -60 L 560 420 L 535 760 L 510 1140';

const SOUTH_CROSS_STREET =
  'M -480 842 L 660 765 L 975 730 L 1425 760 L 2450 820';

export const Scene3GoogleOffset: React.FC<Scene3GoogleOffsetProps> = ({ t }) => {
  // ---------------------------------------------------------------------------
  // 3.1 & 3.2: Border Map on Google Maps (29.93s – 40.70s)
  // ---------------------------------------------------------------------------
  // Exact zero-jump handoff at t = 29.93s: terrainShiftMix = 1, roadShiftMix = 1, tileMismatchMix = 1, satelliteMix = 1
  // Beat 1 (34.10s .. 41.00s): border vector road gap persists (roadShiftMix stays 1) while Google Maps takes over
  // Beat 2 (36.40s .. 38.80s): satellite terrain aligns on WGS-84 & stepped tile mosaic dissolves into one consistent image
  const terrainShiftMix = 1 - progress(t, 36.40, 38.60, easeInOutCubic);
  const tileMismatchMix = 1 - progress(t, 36.40, 38.80, easeInOutCubic);

  // Provider badge switches cleanly from 国内互联网地图 -> 谷歌地图 (30.15s .. 31.35s)
  const isGoogleBadge = t >= 30.72;
  const providerBadgeOpacity =
    t < 30.72
      ? 1 - progress(t, 30.15, 30.72, easeInOutCubic)
      : progress(t, 30.72, 31.35, easeOutCubic);

  // Beat 1: Persisting border road-gap markers (34.10s .. 41.00s)
  const gapHighlightOpacity = fadeInOut(
    t,
    34.10,
    34.95,
    40.25,
    41.00,
    easeInOutCubic
  );
  // Beat 2: Dual-status confirmation badge "路网仍有缺口 | 影像完全一致" (37.40s .. 41.00s)
  const statusBadgeOpacity = fadeInOut(
    t,
    37.40,
    38.10,
    40.25,
    41.00,
    easeInOutCubic
  );

  // ---------------------------------------------------------------------------
  // 3.3: Pan smoothly from border corridor into domestic urban scene (40.70s – 44.60s)
  // ---------------------------------------------------------------------------
  const panProgress = progress(t, 40.70, 44.60, easeInOutCubic);
  const borderPanX = panProgress * 520;
  const urbanPanX = (panProgress - 1) * 420;
  const borderMapOpacity = 1 - progress(panProgress, 0.15, 0.60, easeInOutCubic);
  const urbanMapOpacity = progress(panProgress, 0.28, 0.78, easeInOutCubic);
  const showBorderMap = borderMapOpacity > 0.001;
  const showUrbanScene = urbanMapOpacity > 0.001;

  // Fade border-only territory labels out cleanly as the pan begins
  const borderLabelsOpacity = 1 - progress(t, 40.70, 42.10, easeOutCubic);

  // Domestic city context pill (42.80s .. 52.95s)
  const cityLabelOpacity = fadeInOut(
    t,
    42.80,
    43.55,
    52.45,
    53.05,
    easeInOutCubic
  );

  // ---------------------------------------------------------------------------
  // 3.4: Vector vs Satellite Offset Callouts & Exit (45.00s – 53.39s)
  // ---------------------------------------------------------------------------
  const vectorPulseOpacity = interp(t, 45.20, 46.40, 0.86, 0.95, easeOutCubic);
  const offsetCalloutOpacity = fadeInOut(
    t,
    48.60,
    49.35,
    52.75,
    53.25,
    easeInOutCubic
  );

  // Smooth tail fade to warm paper by 53.39s for seamless Act 4 transition
  const sceneExitOpacity = 1 - progress(t, 52.95, 53.39, easeInOutCubic);

  const { domStop, forStart } = getBorderStopPoints(1);
  const gapMidWorld = {
    x: (domStop.x + forStart.x) / 2,
    y: (domStop.y + forStart.y) / 2,
  };
  const gapMidScreen = worldToScreen(
    gapMidWorld.x,
    gapMidWorld.y,
    BORDER_SCALE,
    BORDER_FOCUS_X,
    BORDER_FOCUS_Y,
    960 + borderPanX,
    540
  );

  return (
    <AbsoluteFill
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        fontFamily: TYPOGRAPHY.serifFamily,
        fontWeight: TYPOGRAPHY.defaultWeight,
        letterSpacing: TYPOGRAPHY.letterSpacing,
        opacity: sceneExitOpacity,
        overflow: 'hidden',
      }}
    >
      {/* Seamless satellite base color during pan */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#D5CEB9',
        }}
      />

      {/* Part A: Border Map panning out smoothly and dissolving into satellite ground */}
      {showBorderMap && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: borderMapOpacity,
          }}
        >
          <BorderMapVisuals
            scale={BORDER_SCALE}
            focusX={BORDER_FOCUS_X}
            focusY={BORDER_FOCUS_Y}
            viewportCenterX={960 + borderPanX}
            satelliteMix={1}
            shiftMix={terrainShiftMix}
            roadShiftMix={1}
            tileMismatchMix={tileMismatchMix}
            referenceCorridorOpacity={0}
            borderOpacity={borderLabelsOpacity}
          >
            {/* Persisting border vector road-gap markers (GCJ-02 domestic vs WGS-84 foreign) */}
            {gapHighlightOpacity > 0.01 && (
              <g opacity={gapHighlightOpacity}>
                <line
                  x1={domStop.x}
                  y1={domStop.y}
                  x2={forStart.x}
                  y2={forStart.y}
                  stroke={COLORS.paper}
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={0.75}
                />
                <line
                  x1={domStop.x}
                  y1={domStop.y}
                  x2={forStart.x}
                  y2={forStart.y}
                  stroke={COLORS.brickRed}
                  strokeWidth={3.6}
                  strokeDasharray="7 5"
                  strokeLinecap="round"
                />
                <circle
                  cx={domStop.x}
                  cy={domStop.y}
                  r={14}
                  fill="rgba(184, 74, 57, 0.16)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.4}
                />
                <circle cx={domStop.x} cy={domStop.y} r={5.5} fill={COLORS.brickRed} />
                <circle
                  cx={forStart.x}
                  cy={forStart.y}
                  r={14}
                  fill="rgba(184, 74, 57, 0.16)"
                  stroke={COLORS.brickRed}
                  strokeWidth={2.4}
                />
                <circle
                  cx={forStart.x}
                  cy={forStart.y}
                  r={5.5}
                  fill={COLORS.paper}
                  stroke={COLORS.brickRed}
                  strokeWidth={2.8}
                />
              </g>
            )}
          </BorderMapVisuals>
        </div>
      )}

      {/* Part B: Domestic Urban Scene gliding in seamlessly over the satellite ground */}
      {showUrbanScene && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: urbanMapOpacity,
            transform: `translateX(${urbanPanX}px)`,
          }}
        >
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'block',
              overflow: 'visible',
            }}
          >
            {/* Subtle urban parcel grid */}
            <g stroke="rgba(116, 108, 92, 0.18)" strokeWidth={1.2} fill="none">
              {[-220, 0, 220, 440, 660, 880, 1100, 1320, 1540, 1760, 1980, 2200].map(
                (x) => (
                  <line key={`ux-${x}`} x1={x} y1={0} x2={x} y2={DESIGN_HEIGHT} />
                )
              )}
              {[180, 360, 540, 720, 900].map((y) => (
                <line key={`uy-${y}`} x1={-480} y1={y} x2={2450} y2={y} />
              ))}
            </g>

            {/* Riverside park lawns (satellite ground) */}
            <path
              d="M 980 455 Q 1120 442 1255 462 Q 1235 545 1015 552 Z"
              fill="#B9C4A8"
              stroke="rgba(94, 122, 107, 0.35)"
              strokeWidth={1.5}
            />
            <rect
              x={590}
              y={455}
              width={185}
              height={88}
              rx={16}
              fill="#BCC6AC"
              stroke="rgba(94, 122, 107, 0.32)"
              strokeWidth={1.5}
            />

            {/* City Stadium / Sports Arena (true WGS-84 satellite landmark at 430, 415) */}
            <g transform="translate(430, 415)">
              <ellipse
                cx={6}
                cy={7}
                rx={92}
                ry={64}
                fill="rgba(31, 36, 33, 0.18)"
              />
              <ellipse
                cx={0}
                cy={0}
                rx={92}
                ry={64}
                fill="#C4BCAB"
                stroke="#8D8574"
                strokeWidth={2.5}
              />
              <ellipse
                cx={0}
                cy={0}
                rx={68}
                ry={44}
                fill="#B87D66"
                stroke="rgba(247, 243, 235, 0.65)"
                strokeWidth={1.6}
              />
              <ellipse
                cx={0}
                cy={0}
                rx={48}
                ry={28}
                fill="#7D967B"
                stroke="rgba(247, 243, 235, 0.72)"
                strokeWidth={1.4}
              />
              <line
                x1={0}
                y1={-28}
                x2={0}
                y2={28}
                stroke="rgba(247, 243, 235, 0.55)"
                strokeWidth={1.2}
              />
            </g>

            {/* True Satellite River Bend */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={RIVER_CURVE} stroke="#DDD1B4" strokeWidth={112} />
              <path d={RIVER_CURVE} stroke="#7A96A6" strokeWidth={88} />
              <path d={RIVER_CURVE} stroke="#59788A" strokeWidth={68} />
            </g>

            {/* Park Canopy Clusters */}
            <g>
              {PARK_TREES.map((tree, idx) => (
                <g key={`pt-${idx}`}>
                  <circle
                    cx={tree.x + 5}
                    cy={tree.y + 6}
                    r={tree.r}
                    fill="rgba(31, 36, 33, 0.16)"
                  />
                  <circle cx={tree.x} cy={tree.y} r={tree.r} fill={tree.tone} />
                </g>
              ))}
            </g>

            {/* Residential City Blocks with Shadows */}
            <g>
              {URBAN_BLOCKS.map((b, idx) => (
                <g key={`ub-${idx}`}>
                  <rect
                    x={b.x + 5}
                    y={b.y + 5}
                    width={b.w}
                    height={b.h}
                    rx={3}
                    fill="rgba(31, 36, 33, 0.18)"
                  />
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx={3}
                    fill={b.fill}
                    stroke="rgba(31, 36, 33, 0.25)"
                    strokeWidth={1.2}
                  />
                </g>
              ))}
            </g>

            {/* True Satellite Compacted Roadbeds (WGS-84 anchored) */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Minor streets */}
              <path d={SOUTH_CROSS_STREET} stroke="#8D8575" strokeWidth={14} />
              <path d={SOUTH_CROSS_STREET} stroke="#B7AE9E" strokeWidth={10} />
              <path d={WEST_AVENUE} stroke="#8D8575" strokeWidth={16} />
              <path d={WEST_AVENUE} stroke="#B7AE9E" strokeWidth={11} />
              <path d={EAST_RING_ROAD} stroke="#8D8575" strokeWidth={18} />
              <path d={EAST_RING_ROAD} stroke="#B7AE9E" strokeWidth={13} />

              {/* Main E-W & N-S Arterials */}
              <path d={EW_AVENUE} stroke="#7F786A" strokeWidth={24} />
              <path d={EW_AVENUE} stroke="#B8B0A0" strokeWidth={18} />
              <path d={NS_AVENUE_BRIDGE} stroke="#7F786A" strokeWidth={24} />
              <path d={NS_AVENUE_BRIDGE} stroke="#B8B0A0" strokeWidth={18} />

              {/* True Overpass Interchange Loops at (860, 420) */}
              <circle cx={860} cy={420} r={44} stroke="#7F786A" strokeWidth={13} />
              <circle cx={860} cy={420} r={44} stroke="#B8B0A0" strokeWidth={9} />
            </g>

            {/* True Satellite Bridge Deck & Piers across River at (915, 585) */}
            <g>
              <line
                x1={893}
                y1={518}
                x2={938}
                y2={652}
                stroke="rgba(31, 36, 33, 0.28)"
                strokeWidth={34}
                strokeLinecap="butt"
              />
              <line
                x1={888}
                y1={515}
                x2={933}
                y2={649}
                stroke="#8F8778"
                strokeWidth={30}
                strokeLinecap="butt"
              />
              <line
                x1={888}
                y1={515}
                x2={933}
                y2={649}
                stroke="#C5BDAD"
                strokeWidth={22}
                strokeLinecap="butt"
              />
              {/* Bridge piers in water */}
              <circle cx={902} cy={556} r={5} fill="#766F61" />
              <circle cx={920} cy={610} r={5} fill="#766F61" />
            </g>

            {/* ----------------------------------------------------------------- */}
            {/* Shifted Google Vector Road Overlay (+110, -78 px in screen space) */}
            {/* Bridge floats over dry land; avenues slice straight across blocks */}
            {/* ----------------------------------------------------------------- */}
            <g
              transform={`translate(${VECTOR_OFFSET_DX}, ${VECTOR_OFFSET_DY})`}
              opacity={vectorPulseOpacity}
            >
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {/* Shifted secondary roads */}
                <path
                  d={SOUTH_CROSS_STREET}
                  stroke="rgba(31, 36, 33, 0.32)"
                  strokeWidth={13}
                />
                <path
                  d={SOUTH_CROSS_STREET}
                  stroke="rgba(247, 243, 235, 0.88)"
                  strokeWidth={9}
                />
                <path
                  d={WEST_AVENUE}
                  stroke="rgba(31, 36, 33, 0.34)"
                  strokeWidth={15}
                />
                <path
                  d={WEST_AVENUE}
                  stroke="rgba(247, 243, 235, 0.90)"
                  strokeWidth={10.5}
                />
                <path
                  d={EAST_RING_ROAD}
                  stroke="rgba(31, 36, 33, 0.36)"
                  strokeWidth={17}
                />
                <path
                  d={EAST_RING_ROAD}
                  stroke="rgba(247, 243, 235, 0.92)"
                  strokeWidth={12}
                />

                {/* Shifted main E-W & N-S arterial avenues (amber) */}
                <path
                  d={EW_AVENUE}
                  stroke="rgba(31, 36, 33, 0.44)"
                  strokeWidth={22}
                />
                <path d={EW_AVENUE} stroke={COLORS.amber} strokeWidth={15.5} />
                <path
                  d={EW_AVENUE}
                  stroke="rgba(247, 243, 235, 0.78)"
                  strokeWidth={2.2}
                  strokeDasharray="16 14"
                />

                <path
                  d={NS_AVENUE_BRIDGE}
                  stroke="rgba(31, 36, 33, 0.44)"
                  strokeWidth={22}
                />
                <path
                  d={NS_AVENUE_BRIDGE}
                  stroke={COLORS.amber}
                  strokeWidth={15.5}
                />
                <path
                  d={NS_AVENUE_BRIDGE}
                  stroke="rgba(247, 243, 235, 0.78)"
                  strokeWidth={2.2}
                  strokeDasharray="16 14"
                />

                {/* Shifted Overpass Interchange Ring */}
                <circle
                  cx={860}
                  cy={420}
                  r={44}
                  stroke="rgba(31, 36, 33, 0.42)"
                  strokeWidth={13}
                />
                <circle
                  cx={860}
                  cy={420}
                  r={44}
                  stroke={COLORS.amber}
                  strokeWidth={8.5}
                />
              </g>

              {/* Shifted Vector Bridge Outline (floating over dry land north of river!) */}
              <g>
                <line
                  x1={888}
                  y1={515}
                  x2={933}
                  y2={649}
                  stroke="rgba(31, 36, 33, 0.46)"
                  strokeWidth={30}
                />
                <line
                  x1={888}
                  y1={515}
                  x2={933}
                  y2={649}
                  stroke={COLORS.amber}
                  strokeWidth={23}
                />
                <line
                  x1={888}
                  y1={515}
                  x2={933}
                  y2={649}
                  stroke={COLORS.paper}
                  strokeWidth={2.4}
                  strokeDasharray="10 10"
                />
              </g>

              {/* Shifted Stadium Vector POI Ring */}
              <ellipse
                cx={430}
                cy={415}
                rx={92}
                ry={64}
                fill="rgba(78, 101, 122, 0.14)"
                stroke={COLORS.slateBlue}
                strokeWidth={3.2}
                strokeDasharray="10 6"
              />
            </g>

            {/* ----------------------------------------------------------------- */}
            {/* 48.00s – 52.95s: 5 Animated brickRed Offset Vectors              */}
            {/* ----------------------------------------------------------------- */}
            <g>
              {OFFSET_PAIRS.map((pair) => {
                const drawP = progress(
                  t,
                  pair.delaySec,
                  pair.delaySec + 0.75,
                  easeOutCubic
                );
                if (drawP <= 0.01) return null;

                const vecX = pair.satX + VECTOR_OFFSET_DX;
                const vecY = pair.satY + VECTOR_OFFSET_DY;
                const curX = pair.satX + (vecX - pair.satX) * drawP;
                const curY = pair.satY + (vecY - pair.satY) * drawP;

                const angle = Math.atan2(vecY - pair.satY, vecX - pair.satX);
                const headLen = 14 * Math.min(1, drawP * 1.6);
                const leftWingX = curX - headLen * Math.cos(angle - 0.45);
                const leftWingY = curY - headLen * Math.sin(angle - 0.45);
                const rightWingX = curX - headLen * Math.cos(angle + 0.45);
                const rightWingY = curY - headLen * Math.sin(angle + 0.45);

                return (
                  <g key={pair.id} opacity={Math.min(1, drawP * 2)}>
                    {/* True satellite landmark anchor */}
                    <circle
                      cx={pair.satX}
                      cy={pair.satY}
                      r={10}
                      fill="rgba(247, 243, 235, 0.88)"
                      stroke={COLORS.brickRed}
                      strokeWidth={3}
                    />
                    <circle
                      cx={pair.satX}
                      cy={pair.satY}
                      r={3.5}
                      fill={COLORS.brickRed}
                    />

                    {/* Crisp vector arrow from true satellite -> shifted vector */}
                    <line
                      x1={pair.satX}
                      y1={pair.satY}
                      x2={curX}
                      y2={curY}
                      stroke={COLORS.paper}
                      strokeWidth={6.5}
                      strokeLinecap="round"
                      opacity={0.75}
                    />
                    <line
                      x1={pair.satX}
                      y1={pair.satY}
                      x2={curX}
                      y2={curY}
                      stroke={COLORS.brickRed}
                      strokeWidth={3.6}
                      strokeLinecap="round"
                    />
                    {drawP > 0.25 && (
                      <polygon
                        points={`${curX},${curY} ${leftWingX},${leftWingY} ${rightWingX},${rightWingY}`}
                        fill={COLORS.brickRed}
                      />
                    )}
                    {drawP > 0.85 && (
                      <circle
                        cx={vecX}
                        cy={vecY}
                        r={12}
                        fill="none"
                        stroke={COLORS.brickRed}
                        strokeWidth={2.2}
                        opacity={(drawP - 0.85) / 0.15}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      )}

      {/* Persistent Top-left Map Provider Badge (matches BorderMapVisuals exact geometry) */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 44,
          opacity: providerBadgeOpacity,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 12,
          backgroundColor: 'rgba(247, 243, 235, 0.94)',
          border: '1.5px solid rgba(31, 36, 33, 0.16)',
          boxShadow: '0 8px 24px rgba(31, 36, 33, 0.09)',
          fontSize: 30,
          color: COLORS.ink,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: isGoogleBadge ? COLORS.slateBlue : COLORS.amber,
          }}
        />
        {isGoogleBadge ? '谷歌地图' : '国内互联网地图'}
      </div>

      {/* Persistent Top-right Editorial Mode Pill (matches BorderMapVisuals exact geometry) */}
      <div
        style={{
          position: 'absolute',
          right: 56,
          top: 44,
          display: 'inline-flex',
          alignItems: 'center',
          padding: 6,
          borderRadius: 999,
          backgroundColor: 'rgba(247, 243, 235, 0.95)',
          border: '1.5px solid rgba(31, 36, 33, 0.18)',
          boxShadow: '0 8px 24px rgba(31, 36, 33, 0.10)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: 320,
            height: 50,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 160,
              height: 50,
              borderRadius: 999,
              backgroundColor: COLORS.ink,
              transform: 'translateX(160px)',
            }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: 160,
              height: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              color: COLORS.inkMuted,
            }}
          >
            路网视图
          </div>
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: 160,
              height: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              color: COLORS.paper,
            }}
          >
            卫星影像
          </div>
        </div>
      </div>

      {/* 3.2 Dual-Status Badge: 路网仍有缺口 | 影像完全一致 */}
      {statusBadgeOpacity > 0.01 && (
        <>
          <svg
            width={DESIGN_WIDTH}
            height={DESIGN_HEIGHT}
            viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <g opacity={statusBadgeOpacity}>
              <polyline
                points={`${gapMidScreen.x + 28},${gapMidScreen.y + 18} 1125,674 1175,674`}
                fill="none"
                stroke="rgba(247, 243, 235, 0.85)"
                strokeWidth={5}
              />
              <polyline
                points={`${gapMidScreen.x + 28},${gapMidScreen.y + 18} 1125,674 1175,674`}
                fill="none"
                stroke={COLORS.slateBlue}
                strokeWidth={2.6}
              />
              <circle
                cx={gapMidScreen.x + 28}
                cy={gapMidScreen.y + 18}
                r={5}
                fill={COLORS.brickRed}
              />
            </g>
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 1175,
              top: 644,
              opacity: statusBadgeOpacity,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(247, 243, 235, 0.96)',
              border: `2px solid ${COLORS.slateBlue}`,
              boxShadow: '0 10px 26px rgba(31, 36, 33, 0.14)',
              fontSize: 30,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                color: COLORS.brickRed,
              }}
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  backgroundColor: COLORS.brickRed,
                }}
              />
              路网仍有缺口
            </span>
            <span style={{ color: 'rgba(31, 36, 33, 0.24)' }}>|</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                color: COLORS.sage,
              }}
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  backgroundColor: COLORS.sage,
                }}
              />
              影像完全一致
            </span>
          </div>
        </>
      )}

      {/* 3.3 Domestic Urban Context Badge */}
      {cityLabelOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 124,
            opacity: cityLabelOpacity,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.92)',
            border: '1.5px solid rgba(31, 36, 33, 0.16)',
            boxShadow: '0 6px 20px rgba(31, 36, 33, 0.09)',
            fontSize: 32,
            color: COLORS.ink,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: COLORS.slateBlue,
            }}
          />
          国内任意城市视角
        </div>
      )}

      {/* 3.4 BrickRed Offset Callout: 路网与影像严重偏移 + 偏移约 50–700 m */}
      {offsetCalloutOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 525,
            opacity: offsetCalloutOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 8,
            padding: '16px 28px',
            borderRadius: 14,
            backgroundColor: 'rgba(247, 243, 235, 0.96)',
            border: `2.5px solid ${COLORS.brickRed}`,
            boxShadow: '0 10px 28px rgba(31, 36, 33, 0.14)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 36,
              color: COLORS.brickRed,
              lineHeight: 1.2,
            }}
          >
            路网与影像严重偏移
          </div>
          <div
            style={{
              fontSize: 30,
              color: COLORS.inkMuted,
              lineHeight: 1.2,
            }}
          >
            偏移约 50–700 m
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
