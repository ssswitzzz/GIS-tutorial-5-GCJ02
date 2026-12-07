import React, { useId } from 'react';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/videoConfig';
import {
  BORDER_LEFT_CLIP_PATH,
  BORDER_PATH,
  BORDER_RIGHT_CLIP_PATH,
  CONTINUOUS_ROAD_POINTS,
  GCJ_BORDER_SHIFT,
  Point,
  PointTuple,
  getBorderX,
  pointsToSvgPath,
  splitRoadAtBorder,
} from '../design/borderGeometry';
import { clamp01 } from '../design/motion';
import { COLORS, TYPOGRAPHY } from '../design/tokens';

export interface BorderMapVisualsProps {
  /** Camera zoom factor centered at (focusX, focusY). Default 1. */
  scale?: number;
  /** World X coordinate placed at viewportCenterX. Default 960. */
  focusX?: number;
  /** World Y coordinate placed at viewportCenterY. Default 540. */
  focusY?: number;
  /** Screen X target for (focusX, focusY). Default 960. */
  viewportCenterX?: number;
  /** Screen Y target for (focusX, focusY). Default 540. */
  viewportCenterY?: number;
  /**
   * 0 = warm paper road network view,
   * 1 = paper-harmonized procedural satellite view.
   * Intermediate values drive a smooth diagonal reveal wipe.
   */
  satelliteMix?: number;
  /**
   * 0 = aligned on WGS-84 across the border,
   * 1 = domestic (境内) terrain/features shifted by GCJ_BORDER_SHIFT.
   */
  shiftMix?: number;
  /**
   * 0 = aligned on WGS-84 across the border,
   * 1 = domestic (境内) vector road network shifted by GCJ_BORDER_SHIFT.
   * Defaults to `shiftMix` when omitted.
   */
  roadShiftMix?: number;
  /**
   * 0 = completely uniform, consistent satellite imagery across the border,
   * 1 = domestic-vs-foreign stair-stepped rectangular satellite tile patchwork.
   * Defaults to `shiftMix` when omitted.
   */
  tileMismatchMix?: number;
  /** Opacity of the dashed true continuous cross-border corridor reference. Default 0. */
  referenceCorridorOpacity?: number;
  /** Opacity of the country border line and territory badges. Default 1. */
  borderOpacity?: number;
  /** Opacity multiplier for vector road overlays. Default auto-balances with satelliteMix. */
  roadOverlayOpacity?: number;
  /** Optional rounded-rect viewport mask inside the 1920x1080 SVG (e.g. phone screen). */
  screenMask?: {
    x: number;
    y: number;
    width: number;
    height: number;
    rx: number;
  };
  /** Optional top-right editorial mode toggle pill (`路网视图` / `卫星影像`). */
  modePill?: {
    visible: boolean;
    /** 0 = 路网视图, 1 = 卫星影像 */
    satelliteProgress: number;
    opacity?: number;
  };
  /** Optional top-left map provider badge (e.g. `国内互联网地图` / `谷歌地图`). */
  providerBadge?: {
    label: string;
    accentColor?: string;
    opacity?: number;
  };
  /** Optional world-space overlay SVG elements rendered inside the exact camera transform. */
  children?: React.ReactNode;
}

/** Map a world point (1920x1080 space) into screen coordinates under the active camera. */
export function worldToScreen(
  wx: number,
  wy: number,
  scale = 1,
  focusX = DESIGN_WIDTH / 2,
  focusY = DESIGN_HEIGHT / 2,
  viewportCenterX = DESIGN_WIDTH / 2,
  viewportCenterY = DESIGN_HEIGHT / 2
): Point {
  return {
    x: viewportCenterX + (wx - focusX) * scale,
    y: viewportCenterY + (wy - focusY) * scale,
  };
}

/**
 * Exact intersection points on `BORDER_PATH` for the shifted domestic highway
 * (`domStop`) and unshifted foreign highway (`forStart`).
 */
export function getBorderStopPoints(shiftMix = 1): {
  domStop: Point;
  forStart: Point;
} {
  const dx = shiftMix * GCJ_BORDER_SHIFT.dx;
  const dy = shiftMix * GCJ_BORDER_SHIFT.dy;
  const shiftedPts = CONTINUOUS_ROAD_POINTS.map(
    ([x, y]) => [x + dx, y + dy] as const
  );
  const { crossPoint: domStop } = splitRoadAtBorder(shiftedPts, getBorderX);
  const { crossPoint: forStart } = splitRoadAtBorder(
    CONTINUOUS_ROAD_POINTS,
    getBorderX
  );
  return { domStop, forStart };
}

// --- Deterministic world geometry (1920x1080 base space, extended margins for pan/zoom) ---

const EXTENDED_HIGHWAY_POINTS: readonly PointTuple[] = [
  [-280, 998],
  ...CONTINUOUS_ROAD_POINTS,
  [2260, 114],
];
const EXTENDED_HIGHWAY_PATH = pointsToSvgPath(EXTENDED_HIGHWAY_POINTS);
const REFERENCE_CORRIDOR_PATH = pointsToSvgPath(CONTINUOUS_ROAD_POINTS);

const SECONDARY_CROSS_ROAD_POINTS: readonly PointTuple[] = [
  [-220, 772],
  [220, 748],
  [540, 738],
  [840, 732],
  [1040, 724],
  [1360, 694],
  [1720, 662],
  [2180, 632],
];
const SECONDARY_CROSS_ROAD_PATH = pointsToSvgPath(SECONDARY_CROSS_ROAD_POINTS);

const RIVER_CENTER_POINTS: readonly PointTuple[] = [
  [-260, 428],
  [80, 392],
  [360, 344],
  [640, 306],
  [905, 326],
  [1180, 356],
  [1490, 296],
  [1810, 242],
  [2240, 198],
];
const RIVER_PATH = pointsToSvgPath(RIVER_CENTER_POINTS);

const DOMESTIC_TRIBUTARY_PATH = pointsToSvgPath([
  [230, 670],
  [330, 560],
  [445, 445],
  [560, 355],
  [640, 306],
]);

// Domestic street network (visible inside phone screen & left side of border)
const DOMESTIC_LOCAL_ROADS: readonly string[] = [
  pointsToSvgPath([
    [515, -80],
    [522, 220],
    [526, 480],
    [522, 620],
    [544, 780],
    [562, 1140],
  ]),
  pointsToSvgPath([
    [350, 80],
    [362, 390],
    [376, 610],
    [392, 960],
  ]),
  pointsToSvgPath([
    [695, 40],
    [682, 340],
    [672, 540],
    [684, 860],
  ]),
  pointsToSvgPath([
    [160, 515],
    [380, 502],
    [560, 492],
    [765, 480],
  ]),
  pointsToSvgPath([
    [220, 638],
    [430, 624],
    [522, 620],
    [660, 612],
  ]),
  pointsToSvgPath([
    [260, 210],
    [490, 202],
    [740, 188],
  ]),
];

// Foreign feeder streets (right side of border)
const FOREIGN_LOCAL_ROADS: readonly string[] = [
  pointsToSvgPath([
    [1180, 40],
    [1170, 320],
    [1160, 520],
    [1185, 860],
  ]),
  pointsToSvgPath([
    [1440, 20],
    [1428, 360],
    [1410, 640],
    [1435, 980],
  ]),
  pointsToSvgPath([
    [1040, 560],
    [1260, 540],
    [1540, 515],
    [1860, 490],
  ]),
  pointsToSvgPath([
    [1090, 220],
    [1340, 205],
    [1660, 185],
  ]),
];

// Topographic contour lines for subtle paper-map relief
const CONTOUR_PATHS: readonly string[] = [
  pointsToSvgPath([
    [110, 120],
    [260, 145],
    [380, 195],
    [440, 260],
  ]),
  pointsToSvgPath([
    [80, 165],
    [230, 188],
    [340, 232],
    [395, 290],
  ]),
  pointsToSvgPath([
    [1480, 810],
    [1620, 770],
    [1760, 785],
    [1880, 845],
  ]),
  pointsToSvgPath([
    [1420, 865],
    [1590, 818],
    [1750, 835],
    [1900, 900],
  ]),
];

interface FarmlandParcel {
  points: string;
  fill: string;
  hatchAngle: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const FARMLAND_PALETTE = [
  '#B8C3AB',
  '#C4CCB5',
  '#CFD2BC',
  '#AEBCA6',
  '#D4CCB3',
  '#BFC7AE',
] as const;

function buildFarmlandParcels(): FarmlandParcel[] {
  const parcels: FarmlandParcel[] = [];
  // Band 1: lower valley farmland straddling the border (y: 590..870)
  const cols = [
    140, 275, 415, 555, 695, 835, 975, 1115, 1255, 1395, 1535, 1675,
  ];
  const rows = [595, 680, 770];
  rows.forEach((ry, rIdx) => {
    cols.forEach((cx0, cIdx) => {
      const idx = rIdx * cols.length + cIdx;
      const fill = FARMLAND_PALETTE[(cIdx * 3 + rIdx * 2) % FARMLAND_PALETTE.length];
      const w = 126;
      const h = 74;
      const skew = ((idx % 3) - 1) * 8;
      const x1 = cx0;
      const y1 = ry + ((cIdx % 2) * 6 - 3);
      const x2 = x1 + w;
      const y2 = y1 - 5;
      const x3 = x2 + skew;
      const y3 = y2 + h;
      const x4 = x1 + skew;
      const y4 = y1 + h;
      parcels.push({
        points: `${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`,
        fill,
        hatchAngle: (idx % 2 === 0 ? 12 : -18),
        cx: x1 + w / 2,
        cy: y1 + h / 2,
        w,
        h,
      });
    });
  });

  // Band 2: northern valley fields straddling the border above the river (y: 110..270)
  const northCols = [220, 360, 500, 650, 800, 940, 1085, 1230, 1380, 1530];
  const northRows = [115, 195];
  northRows.forEach((ry, rIdx) => {
    northCols.forEach((cx0, cIdx) => {
      const idx = rIdx * northCols.length + cIdx + 5;
      const fill = FARMLAND_PALETTE[(cIdx * 5 + rIdx) % FARMLAND_PALETTE.length];
      const w = 130;
      const h = 68;
      const x1 = cx0;
      const y1 = ry;
      const x2 = x1 + w;
      const y2 = y1 - 4;
      const x3 = x2 - 6;
      const y3 = y2 + h;
      const x4 = x1 - 6;
      const y4 = y1 + h;
      parcels.push({
        points: `${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`,
        fill,
        hatchAngle: idx % 2 === 0 ? -10 : 22,
        cx: x1 + w / 2,
        cy: y1 + h / 2,
        w,
        h,
      });
    });
  });

  return parcels;
}

const FARMLAND_PARCELS = buildFarmlandParcels();

interface CanopyCluster {
  x: number;
  y: number;
  r: number;
  tone: string;
}

const CANOPY_CLUSTERS: readonly CanopyCluster[] = [
  // Riverbank groves & border foothills
  { x: 310, y: 270, r: 28, tone: '#68806E' },
  { x: 345, y: 262, r: 22, tone: '#78907A' },
  { x: 430, y: 248, r: 24, tone: '#5E7A6B' },
  { x: 610, y: 258, r: 26, tone: '#6C8472' },
  { x: 642, y: 250, r: 19, tone: '#7C937E' },
  { x: 755, y: 392, r: 30, tone: '#5E7A6B' },
  { x: 792, y: 404, r: 22, tone: '#748B77' },
  { x: 825, y: 386, r: 24, tone: '#657E6D' },
  { x: 875, y: 278, r: 25, tone: '#6A8270' },
  { x: 912, y: 268, r: 20, tone: '#7A917C' },
  { x: 1020, y: 412, r: 26, tone: '#5E7A6B' },
  { x: 1052, y: 400, r: 21, tone: '#728976' },
  { x: 1125, y: 295, r: 28, tone: '#667F6E' },
  { x: 1158, y: 305, r: 20, tone: '#7B927D' },
  { x: 1290, y: 375, r: 25, tone: '#637C6B' },
  { x: 1320, y: 365, r: 18, tone: '#778E79' },
  { x: 1470, y: 240, r: 30, tone: '#5E7A6B' },
  { x: 1506, y: 248, r: 22, tone: '#738A76' },
  { x: 720, y: 690, r: 24, tone: '#6A8270' },
  { x: 748, y: 702, r: 18, tone: '#7B927D' },
  { x: 1220, y: 615, r: 27, tone: '#607B6B' },
  { x: 1254, y: 625, r: 20, tone: '#768D78' },
];

interface BuildingFootprint {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  fill: string;
}

const BUILDING_FOOTPRINTS: readonly BuildingFootprint[] = [
  // Domestic town blocks (near phone center & highway)
  { x: 430, y: 530, w: 34, h: 20, rot: -4, fill: '#B89E89' },
  { x: 476, y: 526, w: 28, h: 22, rot: -4, fill: '#C7B6A2' },
  { x: 438, y: 562, w: 42, h: 18, rot: -3, fill: '#A89380' },
  { x: 558, y: 524, w: 36, h: 22, rot: -4, fill: '#C2AE99' },
  { x: 604, y: 520, w: 30, h: 20, rot: -4, fill: '#B69A85' },
  { x: 566, y: 558, w: 40, h: 22, rot: -3, fill: '#CBBBA7' },
  // Domestic border checkpoint / port plaza (just left of border)
  { x: 855, y: 510, w: 42, h: 24, rot: -16, fill: '#C4AF9A' },
  { x: 874, y: 548, w: 34, h: 20, rot: -16, fill: '#B49884' },
  // Foreign border station & village (right of border)
  { x: 1020, y: 472, w: 40, h: 22, rot: -16, fill: '#C4AF9A' },
  { x: 1038, y: 518, w: 32, h: 18, rot: -16, fill: '#B29783' },
  { x: 1210, y: 465, w: 34, h: 20, rot: -8, fill: '#C8B8A4' },
  { x: 1255, y: 458, w: 28, h: 22, rot: -8, fill: '#B69D88' },
  { x: 1295, y: 486, w: 38, h: 20, rot: -6, fill: '#A89482' },
];

// Subtle mountain & foothill relief polygons for richer remote-sensing terrain in satellite mode
const TERRAIN_RIDGES: ReadonlyArray<{ points: string; fill: string }> = [
  // Shaded northern & alpine slopes
  {
    points: '-320,-180 340,-180 510,95 280,235 -90,260 -320,175',
    fill: 'rgba(138, 134, 112, 0.28)',
  },
  {
    points: '460,-180 1080,-180 1220,120 960,210 640,175 490,65',
    fill: 'rgba(146, 142, 118, 0.24)',
  },
  {
    points: '1120,-180 1840,-180 1980,195 1640,265 1310,205 1170,60',
    fill: 'rgba(125, 128, 102, 0.28)',
  },
  // Sunlit highland snow/scree crests (diagonal ridges echoing Himalayan border relief)
  {
    points: '-180,20 140,-45 360,40 210,125 -80,105',
    fill: 'rgba(246, 241, 228, 0.30)',
  },
  {
    points: '480,15 780,-30 920,68 740,140 530,102',
    fill: 'rgba(246, 241, 228, 0.28)',
  },
  {
    points: '1240,10 1580,-35 1740,72 1510,138 1285,88',
    fill: 'rgba(245, 240, 226, 0.24)',
  },
  // Mid-valley foothill aprons & alluvial fans
  {
    points: '50,360 440,320 620,460 420,565 110,515',
    fill: 'rgba(156, 152, 126, 0.22)',
  },
  {
    points: '1120,330 1560,275 1820,430 1520,545 1180,465',
    fill: 'rgba(130, 136, 106, 0.24)',
  },
  {
    points: '-200,835 320,810 680,940 260,1180 -220,1180',
    fill: 'rgba(128, 132, 106, 0.22)',
  },
  {
    points: '1220,760 1760,715 2120,920 1860,1180 1290,1180',
    fill: 'rgba(120, 128, 98, 0.26)',
  },
];

// Subtle web-map square/rectangular tile seams across the world
const TILE_GRID_COLS = [-240, 40, 320, 600, 880, 1160, 1440, 1720, 2000] as const;
const TILE_GRID_ROWS = [-120, 80, 280, 480, 680, 880, 1080] as const;

// Exact stair-stepped boundary path tracing Strip A (cyan haze) & Strip B (dark green) tile blocks
const STRIP_A_POINTS =
  '760,-180 1240,-180 1240,275 1365,275 1365,455 1295,455 1295,655 760,655';
const STRIP_B_LOWER_POINTS =
  '1295,515 1540,515 1540,655 1470,655 1470,770 1710,770 1710,1240 760,1240 760,655 1295,655';

export const BORDER_TILE_SEAM_PATH = [
  `M 1240 -120 L 1240 275 L 1365 275 L 1365 455 L 1295 455 L 1295 655 L ${getBorderX(655).toFixed(1)} 655`,
  'M 1240 275 L 1680 275 L 1680 -120',
  'M 1295 515 L 1540 515 L 1540 655 L 1470 655 L 1470 770 L 1710 770 L 1710 1120',
].join(' ');

export const BORDER_TILE_CORNERS: readonly Point[] = [
  { x: 1240, y: 275 },
  { x: 1365, y: 275 },
  { x: 1365, y: 455 },
  { x: 1295, y: 455 },
  { x: 1295, y: 515 },
  { x: 1540, y: 515 },
  { x: 1540, y: 655 },
  { x: 1295, y: 655 },
  { x: 1470, y: 655 },
  { x: 1470, y: 770 },
  { x: 1710, y: 770 },
];

/**
 * Domestic-vs-foreign stair-stepped rectangular satellite tile patchwork
 * rendered directly over terrain & features (underneath vector roads & border).
 */
const SatelliteTileMismatchOverlay: React.FC<{
  side: 'domestic' | 'foreign';
  mismatchMix: number;
}> = ({ side, mismatchMix }) => {
  if (mismatchMix <= 0.005) return null;

  if (side === 'domestic') {
    return (
      <g opacity={mismatchMix}>
        {/* Sunlit warm clarity lift on the domestic side */}
        <rect
          x={-500}
          y={-300}
          width={2920}
          height={1680}
          fill="rgba(252, 247, 234, 0.16)"
        />
        {/* Crisp domestic sunlit ridge highlights */}
        <polygon
          points="-180,20 140,-45 360,40 210,125 -80,105"
          fill="rgba(255, 252, 242, 0.16)"
        />
        <polygon
          points="480,15 780,-30 920,68 740,140 530,102"
          fill="rgba(255, 252, 242, 0.16)"
        />
        {/* Subtle domestic tile hairline grid */}
        <g stroke="rgba(247, 243, 235, 0.14)" strokeWidth={1}>
          {TILE_GRID_COLS.map((x) => (
            <line key={`dtgx-${x}`} x1={x} y1={-300} x2={x} y2={1380} />
          ))}
          {TILE_GRID_ROWS.map((y) => (
            <line key={`dtgy-${y}`} x1={-500} y1={y} x2={2420} y2={y} />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g opacity={mismatchMix}>
      {/* 1. Outer Foreign Base: drier muted brownish-olive wash */}
      <rect
        x={-500}
        y={-300}
        width={2920}
        height={1680}
        fill="rgba(136, 122, 92, 0.36)"
      />

      {/* Slight per-tile exposure variation across outer foreign tiles */}
      <g>
        <rect x={1160} y={280} width={280} height={200} fill="rgba(116, 102, 74, 0.14)" />
        <rect x={1440} y={80} width={280} height={200} fill="rgba(164, 150, 118, 0.14)" />
        <rect x={1440} y={480} width={280} height={200} fill="rgba(98, 92, 68, 0.16)" />
        <rect x={1720} y={280} width={280} height={200} fill="rgba(154, 140, 108, 0.15)" />
      </g>

      {/* Faint rectangular web-tile grid across outer foreign imagery */}
      <g stroke="rgba(52, 48, 36, 0.18)" strokeWidth={1.1}>
        {TILE_GRID_COLS.map((x) => (
          <line key={`ftgx-${x}`} x1={x} y1={-300} x2={x} y2={1380} />
        ))}
        {TILE_GRID_ROWS.map((y) => (
          <line key={`ftgy-${y}`} x1={-500} y1={y} x2={2420} y2={y} />
        ))}
      </g>

      {/* 2. Stair-Stepped Strip A: Cool Hazy Cyan-Teal Buffer Band hugging the border */}
      <polygon points={STRIP_A_POINTS} fill="rgba(74, 146, 156, 0.38)" />
      <polygon points={STRIP_A_POINTS} fill="rgba(176, 218, 222, 0.24)" />

      {/* 3. Stair-Stepped Strip B: Deep Dark Forest-Green Rectangular Tile Blocks */}
      {/* Upper-right dark-green tile block */}
      <rect
        x={1240}
        y={-180}
        width={440}
        height={455}
        fill="rgba(26, 58, 34, 0.48)"
      />
      <rect
        x={1240}
        y={-180}
        width={440}
        height={455}
        fill="rgba(38, 86, 48, 0.18)"
      />

      {/* Lower stepped dark-green block */}
      <polygon points={STRIP_B_LOWER_POINTS} fill="rgba(22, 54, 30, 0.54)" />
      <polygon points={STRIP_B_LOWER_POINTS} fill="rgba(38, 86, 48, 0.24)" />

      {/* 4. Razor-sharp contrasting tile seam hairlines along the stepped boundaries */}
      <g fill="none">
        <path
          d={BORDER_TILE_SEAM_PATH}
          stroke="rgba(247, 243, 235, 0.52)"
          strokeWidth={2.6}
        />
        <path
          d={BORDER_TILE_SEAM_PATH}
          stroke="rgba(26, 34, 28, 0.65)"
          strokeWidth={1.4}
        />
      </g>
    </g>
  );
};

/** Shared terrain + road artwork rendered for one territory side (clipped by parent). */
const TerritoryMapLayer: React.FC<{
  mode: 'road' | 'satellite';
  roadOverlayOpacity: number;
  side: 'domestic' | 'foreign';
  tileMismatchMix: number;
  satNoiseFilterId: string;
  renderPart?: 'both' | 'terrain' | 'roads';
}> = ({
  mode,
  roadOverlayOpacity,
  side,
  tileMismatchMix,
  satNoiseFilterId,
  renderPart = 'both',
}) => {
  const isSat = mode === 'satellite';
  const showTerrain = renderPart !== 'roads';
  const showRoads = renderPart !== 'terrain';

  return (
    <g>
      {showTerrain && (
        <>
          {/* Base ground */}
      <rect
        x={-500}
        y={-300}
        width={2920}
        height={1680}
        fill={isSat ? '#D5CEB9' : '#F4EFE3'}
      />

      {/* Subtle mountain/foothill relief & organic remote-sensing noise texture in satellite mode */}
      {isSat && (
        <g>
          {TERRAIN_RIDGES.map((r, i) => (
            <polygon key={`ridge-${i}`} points={r.points} fill={r.fill} />
          ))}
          <rect
            x={-500}
            y={-300}
            width={2920}
            height={1680}
            filter={`url(#${satNoiseFilterId})`}
            opacity={0.14}
          />
        </g>
      )}

      {/* Subtle topographic contours in road mode */}
      {!isSat && (
        <g fill="none" stroke="rgba(83, 91, 85, 0.12)" strokeWidth={1.6}>
          {CONTOUR_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}

      {/* Park / farmland patches */}
      {isSat ? (
        <g>
          {FARMLAND_PARCELS.map((p, i) => (
            <g key={i}>
              <polygon
                points={p.points}
                fill={p.fill}
                stroke="rgba(83, 91, 85, 0.24)"
                strokeWidth={1.2}
              />
              <line
                x1={p.cx - p.w * 0.34}
                y1={p.cy - 8}
                x2={p.cx + p.w * 0.34}
                y2={p.cy - 8}
                stroke="rgba(83, 91, 85, 0.14)"
                strokeWidth={1}
                transform={`rotate(${p.hatchAngle}, ${p.cx}, ${p.cy})`}
              />
              <line
                x1={p.cx - p.w * 0.34}
                y1={p.cy + 8}
                x2={p.cx + p.w * 0.34}
                y2={p.cy + 8}
                stroke="rgba(83, 91, 85, 0.14)"
                strokeWidth={1}
                transform={`rotate(${p.hatchAngle}, ${p.cx}, ${p.cy})`}
              />
            </g>
          ))}
        </g>
      ) : (
        <g fill="rgba(94, 122, 107, 0.11)" stroke="rgba(94, 122, 107, 0.22)" strokeWidth={1}>
          <rect x={410} y={405} width={92} height={64} rx={8} />
          <rect x={1200} y={565} width={115} height={75} rx={10} />
        </g>
      )}

      {/* River channel + sandbanks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {isSat && (
          <>
            {/* Sandy inner riverbanks */}
            <path d={RIVER_PATH} stroke="#DDD1B4" strokeWidth={54} />
            <path d={RIVER_PATH} stroke="#7A96A6" strokeWidth={38} />
          </>
        )}
        <path
          d={RIVER_PATH}
          stroke={isSat ? '#59788A' : '#B8CBD6'}
          strokeWidth={isSat ? 28 : 26}
        />
        {!isSat && (
          <path d={RIVER_PATH} stroke="#8FA9B8" strokeWidth={1.4} strokeDasharray="10 10" />
        )}
        <path
          d={DOMESTIC_TRIBUTARY_PATH}
          stroke={isSat ? '#5E7C8E' : '#C2D3DC'}
          strokeWidth={isSat ? 14 : 13}
        />
      </g>

      {/* Forest canopy clusters in satellite mode */}
      {isSat && (
        <g>
          {CANOPY_CLUSTERS.map((c, i) => (
            <g key={i}>
              <circle cx={c.x + 5} cy={c.y + 6} r={c.r} fill="rgba(45, 58, 49, 0.16)" />
              <circle cx={c.x} cy={c.y} r={c.r} fill={c.tone} />
              <circle
                cx={c.x - c.r * 0.24}
                cy={c.y - c.r * 0.22}
                r={c.r * 0.56}
                fill="rgba(247, 243, 235, 0.12)"
              />
            </g>
          ))}
        </g>
      )}

      {/* Building footprints */}
      <g>
        {BUILDING_FOOTPRINTS.map((b, i) => (
          <g
            key={i}
            transform={`rotate(${b.rot}, ${b.x + b.w / 2}, ${b.y + b.h / 2})`}
          >
            {isSat && (
              <rect
                x={b.x + 4}
                y={b.y + 4}
                width={b.w}
                height={b.h}
                rx={2}
                fill="rgba(31, 36, 33, 0.18)"
              />
            )}
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={2}
              fill={isSat ? b.fill : '#E6DEC9'}
              stroke={isSat ? 'rgba(31, 36, 33, 0.24)' : 'rgba(83, 91, 85, 0.24)'}
              strokeWidth={1}
            />
          </g>
        ))}
      </g>

      {/* True satellite compacted roadbed underneath vector overlays */}
      {isSat && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={SECONDARY_CROSS_ROAD_PATH} stroke="#8E8778" strokeWidth={13} />
          <path d={SECONDARY_CROSS_ROAD_PATH} stroke="#B8B0A0" strokeWidth={9.5} />
          <path d={EXTENDED_HIGHWAY_PATH} stroke="#7F786A" strokeWidth={22} />
          <path d={EXTENDED_HIGHWAY_PATH} stroke="#B5AC9B" strokeWidth={16.5} />
        </g>
      )}

          {/* Domestic-vs-foreign stair-stepped satellite tile mosaic mismatch (underneath vector roads & border) */}
          {isSat && (
            <SatelliteTileMismatchOverlay
              side={side}
              mismatchMix={tileMismatchMix}
            />
          )}
        </>
      )}

      {/* Vector road network */}
      {showRoads && (
        <g opacity={roadOverlayOpacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Local feeder streets */}
          {(side === 'domestic' ? DOMESTIC_LOCAL_ROADS : FOREIGN_LOCAL_ROADS).map(
            (d, i) => (
              <g key={i}>
                <path d={d} stroke={isSat ? 'rgba(31,36,33,0.28)' : '#D2C8B4'} strokeWidth={9} />
                <path d={d} stroke={isSat ? 'rgba(247,243,235,0.72)' : '#FCF9F2'} strokeWidth={6} />
              </g>
            )
          )}

          {/* Secondary cross-border county road */}
          <path
            d={SECONDARY_CROSS_ROAD_PATH}
            stroke={isSat ? 'rgba(31,36,33,0.34)' : '#C8BDA7'}
            strokeWidth={11}
          />
          <path
            d={SECONDARY_CROSS_ROAD_PATH}
            stroke={isSat ? 'rgba(247,243,235,0.82)' : '#FFFDF8'}
            strokeWidth={7.5}
          />

          {/* Primary cross-border amber highway */}
          <path
            d={EXTENDED_HIGHWAY_PATH}
            stroke={isSat ? 'rgba(31,36,33,0.45)' : '#9E7328'}
            strokeWidth={20}
          />
          <path
            d={EXTENDED_HIGHWAY_PATH}
            stroke={COLORS.amber}
            strokeWidth={14.5}
          />
          <path
            d={EXTENDED_HIGHWAY_PATH}
            stroke="rgba(247, 243, 235, 0.72)"
            strokeWidth={2.2}
            strokeDasharray="16 14"
          />
        </g>
      )}
    </g>
  );
};

export const BorderMapVisuals: React.FC<BorderMapVisualsProps> = ({
  scale = 1,
  focusX = DESIGN_WIDTH / 2,
  focusY = DESIGN_HEIGHT / 2,
  viewportCenterX = DESIGN_WIDTH / 2,
  viewportCenterY = DESIGN_HEIGHT / 2,
  satelliteMix = 0,
  shiftMix = 1,
  roadShiftMix,
  tileMismatchMix,
  referenceCorridorOpacity = 0,
  borderOpacity = 1,
  roadOverlayOpacity,
  screenMask,
  modePill,
  providerBadge,
  children,
}) => {
  const uid = useId().replace(/:/g, '');
  const leftClipId = `bmv-left-${uid}`;
  const rightClipId = `bmv-right-${uid}`;
  const satWipeClipId = `bmv-sat-wipe-${uid}`;
  const satNoiseFilterId = `bmv-sat-noise-${uid}`;
  const screenMaskClipId = `bmv-screen-${uid}`;

  const satMix = clamp01(satelliteMix);
  const sMix = clamp01(shiftMix);
  const rMix = clamp01(roadShiftMix ?? sMix);
  const tMismatch = clamp01(tileMismatchMix ?? sMix);
  const terrainDx = sMix * GCJ_BORDER_SHIFT.dx;
  const terrainDy = sMix * GCJ_BORDER_SHIFT.dy;
  const roadDx = rMix * GCJ_BORDER_SHIFT.dx;
  const roadDy = rMix * GCJ_BORDER_SHIFT.dy;

  const effectiveRoadOpacity =
    roadOverlayOpacity !== undefined
      ? clamp01(roadOverlayOpacity)
      : 1 - 0.24 * satMix;

  const cameraTransform = `translate(${viewportCenterX}, ${viewportCenterY}) scale(${scale}) translate(${-focusX}, ${-focusY})`;

  // 45-degree diagonal reveal wipe (x - y >= D) sweeping from top-right across (960, 540) to bottom-left
  const wipeD = 2000 - 3160 * satMix;
  const wipeTopX = wipeD - 200;
  const wipeBottomX = wipeD + 1280;
  const wipePolygonPoints = `${wipeTopX},-200 4000,-200 4000,1280 ${wipeBottomX},1280`;
  const wipeEdgeStart = { x: wipeTopX, y: -200 };
  const wipeEdgeEnd = { x: wipeBottomX, y: 1280 };
  const wipeEdgeOpacity =
    satMix > 0.01 && satMix < 0.99
      ? Math.sin(satMix * Math.PI) * 0.78
      : 0;

  const domLabelScreen = worldToScreen(
    700,
    225,
    scale,
    focusX,
    focusY,
    viewportCenterX,
    viewportCenterY
  );
  const forLabelScreen = worldToScreen(
    1185,
    225,
    scale,
    focusX,
    focusY,
    viewportCenterX,
    viewportCenterY
  );

  const renderMapPair = (mode: 'road' | 'satellite') => (
    <g>
      <rect
        x={-500}
        y={-300}
        width={2920}
        height={1680}
        fill={mode === 'satellite' ? '#D5CEB9' : '#F4EFE3'}
      />
      {/* Foreign (境外) terrain: unshifted WGS-84 */}
      <g clipPath={`url(#${rightClipId})`}>
        <TerritoryMapLayer
          mode={mode}
          roadOverlayOpacity={effectiveRoadOpacity}
          side="foreign"
          tileMismatchMix={tMismatch}
          satNoiseFilterId={satNoiseFilterId}
          renderPart="terrain"
        />
      </g>

      {/* Domestic (境内) terrain: shifted by shiftMix * GCJ_BORDER_SHIFT, clipped at border */}
      <g clipPath={`url(#${leftClipId})`}>
        <g transform={`translate(${terrainDx}, ${terrainDy})`}>
          <TerritoryMapLayer
            mode={mode}
            roadOverlayOpacity={effectiveRoadOpacity}
            side="domestic"
            tileMismatchMix={tMismatch}
            satNoiseFilterId={satNoiseFilterId}
            renderPart="terrain"
          />
        </g>
      </g>

      {/* Foreign (境外) vector roads: unshifted WGS-84 */}
      <g clipPath={`url(#${rightClipId})`}>
        <TerritoryMapLayer
          mode={mode}
          roadOverlayOpacity={effectiveRoadOpacity}
          side="foreign"
          tileMismatchMix={tMismatch}
          satNoiseFilterId={satNoiseFilterId}
          renderPart="roads"
        />
      </g>

      {/* Domestic (境内) vector roads: shifted independently by roadShiftMix * GCJ_BORDER_SHIFT */}
      <g clipPath={`url(#${leftClipId})`}>
        <g transform={`translate(${roadDx}, ${roadDy})`}>
          <TerritoryMapLayer
            mode={mode}
            roadOverlayOpacity={effectiveRoadOpacity}
            side="domestic"
            tileMismatchMix={tMismatch}
            satNoiseFilterId={satNoiseFilterId}
            renderPart="roads"
          />
        </g>
      </g>
    </g>
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        overflow: 'hidden',
        fontFamily: TYPOGRAPHY.serifFamily,
      }}
    >
      <svg
        width={DESIGN_WIDTH}
        height={DESIGN_HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        style={{ position: 'absolute', inset: 0, display: 'block' }}
      >
        <defs>
          <clipPath id={leftClipId}>
            <path d={BORDER_LEFT_CLIP_PATH} />
          </clipPath>
          <clipPath id={rightClipId}>
            <path d={BORDER_RIGHT_CLIP_PATH} />
          </clipPath>
          <clipPath id={satWipeClipId}>
            <polygon points={wipePolygonPoints} />
          </clipPath>
          <filter
            id={satNoiseFilterId}
            filterUnits="userSpaceOnUse"
            x={-500}
            y={-300}
            width={2920}
            height={1680}
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014"
              numOctaves={4}
              seed={17}
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0.32 0 0 0 0.14  0 0.30 0 0 0.12  0 0 0.22 0 0.08  0 0 0 1 0"
            />
          </filter>
          {screenMask && (
            <clipPath id={screenMaskClipId}>
              <rect
                x={screenMask.x}
                y={screenMask.y}
                width={screenMask.width}
                height={screenMask.height}
                rx={screenMask.rx}
              />
            </clipPath>
          )}
        </defs>

        <g clipPath={screenMask ? `url(#${screenMaskClipId})` : undefined}>
          <g transform={cameraTransform}>
            {/* Base Road Network Layer */}
            {satMix < 1 && renderMapPair('road')}

            {/* Procedural Satellite Layer (clipped by diagonal reveal wipe when 0 < satMix < 1) */}
            {satMix > 0 && (
              <g
                clipPath={
                  satMix < 0.999 ? `url(#${satWipeClipId})` : undefined
                }
              >
                {renderMapPair('satellite')}
              </g>
            )}

            {/* Real continuous cross-border corridor reference (WGS-84 dashed guide) */}
            {referenceCorridorOpacity > 0.005 && (
              <g opacity={referenceCorridorOpacity}>
                <path
                  d={REFERENCE_CORRIDOR_PATH}
                  fill="none"
                  stroke="rgba(31, 36, 33, 0.25)"
                  strokeWidth={16}
                  strokeLinecap="round"
                />
                <path
                  d={REFERENCE_CORRIDOR_PATH}
                  fill="none"
                  stroke={COLORS.slateBlue}
                  strokeWidth={4}
                  strokeDasharray="12 10"
                  strokeLinecap="round"
                />
                {/* Subtle border port / checkpoint marker at (960, 540) */}
                <circle
                  cx={960}
                  cy={540}
                  r={13}
                  fill={COLORS.paper}
                  stroke={COLORS.slateBlue}
                  strokeWidth={3}
                />
                <circle cx={960} cy={540} r={4.5} fill={COLORS.slateBlue} />
              </g>
            )}

            {/* National Border Curve */}
            {borderOpacity > 0.005 && (
              <g opacity={borderOpacity}>
                <path
                  d={BORDER_PATH}
                  fill="none"
                  stroke={
                    satMix > 0.5
                      ? 'rgba(247, 243, 235, 0.86)'
                      : 'rgba(184, 74, 57, 0.16)'
                  }
                  strokeWidth={satMix > 0.5 ? 11 : 12}
                  strokeLinecap="round"
                />
                <path
                  d={BORDER_PATH}
                  fill="none"
                  stroke={satMix > 0.5 ? COLORS.amber : COLORS.brickRed}
                  strokeWidth={3.6}
                  strokeDasharray="16 9"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* World-space custom scene annotations */}
            {children}
          </g>

          {/* Subtle diagonal wipe edge highlight during road <-> satellite transition */}
          {wipeEdgeOpacity > 0.01 && (
            <line
              x1={wipeEdgeStart.x}
              y1={wipeEdgeStart.y}
              x2={wipeEdgeEnd.x}
              y2={wipeEdgeEnd.y}
              stroke={COLORS.paper}
              strokeWidth={4}
              opacity={wipeEdgeOpacity}
            />
          )}
        </g>
      </svg>

      {/* Screen-space territory labels anchored to world coordinates */}
      {borderOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: borderOpacity,
          }}
        >
          {[
            { text: '中国境内', pos: domLabelScreen, accent: COLORS.amber },
            { text: '境外', pos: forLabelScreen, accent: COLORS.slateBlue },
          ].map((item) => (
            <div
              key={item.text}
              style={{
                position: 'absolute',
                left: item.pos.x,
                top: item.pos.y,
                transform: 'translate(-50%, -50%)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(247, 243, 235, 0.92)',
                border: '1.5px solid rgba(31, 36, 33, 0.18)',
                boxShadow: '0 6px 20px rgba(31, 36, 33, 0.10)',
                fontSize: 32,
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
                  backgroundColor: item.accent,
                  flexShrink: 0,
                }}
              />
              {item.text}
            </div>
          ))}
        </div>
      )}

      {/* Top-left map provider badge */}
      {providerBadge && (providerBadge.opacity ?? 1) > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 44,
            opacity: providerBadge.opacity ?? 1,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 22px',
            borderRadius: 12,
            backgroundColor: 'rgba(247, 243, 235, 0.94)',
            border: '1.5px solid rgba(31, 36, 33, 0.16)',
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.09)',
            fontSize: 30,
            fontWeight: TYPOGRAPHY.defaultWeight,
            letterSpacing: TYPOGRAPHY.letterSpacing,
            color: COLORS.ink,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: providerBadge.accentColor ?? COLORS.amber,
            }}
          />
          {providerBadge.label}
        </div>
      )}

      {/* Top-right editorial mode toggle pill (路网视图 / 卫星影像) */}
      {modePill && modePill.visible && (modePill.opacity ?? 1) > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 56,
            top: 44,
            opacity: modePill.opacity ?? 1,
            display: 'inline-flex',
            alignItems: 'center',
            padding: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(247, 243, 235, 0.95)',
            border: '1.5px solid rgba(31, 36, 33, 0.18)',
            boxShadow: '0 8px 24px rgba(31, 36, 33, 0.10)',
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
            {/* Active sliding thumb */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 160,
                height: 50,
                borderRadius: 999,
                backgroundColor: COLORS.ink,
                transform: `translateX(${clamp01(modePill.satelliteProgress) * 160}px)`,
              }}
            />
            {[
              { label: '路网视图', active: clamp01(modePill.satelliteProgress) < 0.5 },
              { label: '卫星影像', active: clamp01(modePill.satelliteProgress) >= 0.5 },
            ].map((tab) => (
              <div
                key={tab.label}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: 160,
                  height: 50,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  fontWeight: TYPOGRAPHY.defaultWeight,
                  letterSpacing: TYPOGRAPHY.letterSpacing,
                  color: tab.active ? COLORS.paper : COLORS.inkMuted,
                }}
              >
                {tab.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
