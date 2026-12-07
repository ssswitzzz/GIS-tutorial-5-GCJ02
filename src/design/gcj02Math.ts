const KRASOVSKY_A = 6378245.0;
const KRASOVSKY_EE = 0.00669342162296594323;
const WGS84_R = 6378137.0;
const X_PI = (Math.PI * 3000.0) / 180.0;
const DEG2RAD = Math.PI / 180.0;

export const CHINA_GRID_BOUNDS = {
  lonMin: 73,
  lonMax: 135,
  latMin: 18,
  latMax: 54,
} as const;

export interface Gcj02Result {
  lon: number;
  lat: number;
  dLon: number;
  dLat: number;
  offsetMeters: number;
  /** Offset azimuth in radians, measured counter-clockwise from East (atan2(northM, eastM)). */
  bearingRad: number;
}

export interface Bd09Result {
  lon: number;
  lat: number;
  dLon: number;
  dLat: number;
  offsetMeters: number;
}

export function transformLat(x: number, y: number): number {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * Math.PI) +
      20.0 * Math.sin(2.0 * x * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(y * Math.PI) +
      40.0 * Math.sin((y / 3.0) * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((160.0 * Math.sin((y / 12.0) * Math.PI) +
      320.0 * Math.sin((y * Math.PI) / 30.0)) *
      2.0) /
    3.0;
  return ret;
}

export function transformLon(x: number, y: number): number {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * Math.PI) +
      20.0 * Math.sin(2.0 * x * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(x * Math.PI) +
      40.0 * Math.sin((x / 3.0) * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((150.0 * Math.sin((x / 12.0) * Math.PI) +
      300.0 * Math.sin((x / 30.0) * Math.PI)) *
      2.0) /
    3.0;
  return ret;
}

/**
 * Open-source approximate WGS-84 -> GCJ-02 forward transform (Krasovsky ellipsoid).
 */
export function wgs84ToGcj02(lon: number, lat: number): Gcj02Result {
  const rawLat = transformLat(lon - 105.0, lat - 35.0);
  const rawLon = transformLon(lon - 105.0, lat - 35.0);
  const radLat = lat * DEG2RAD;
  const sinLat = Math.sin(radLat);
  const magic = 1 - KRASOVSKY_EE * sinLat * sinLat;
  const sqrtMagic = Math.sqrt(magic);

  const meridianRadius = (KRASOVSKY_A * (1 - KRASOVSKY_EE)) / (magic * sqrtMagic);
  const primeVerticalRadius = KRASOVSKY_A / sqrtMagic;

  const dLat = (rawLat * 180.0) / (meridianRadius * Math.PI);
  const dLon =
    (rawLon * 180.0) / (primeVerticalRadius * Math.cos(radLat) * Math.PI);

  const northMeters = dLat * DEG2RAD * meridianRadius;
  const eastMeters = dLon * DEG2RAD * primeVerticalRadius * Math.cos(radLat);
  const offsetMeters = Math.hypot(eastMeters, northMeters);
  const bearingRad = Math.atan2(northMeters, eastMeters);

  return {
    lon: lon + dLon,
    lat: lat + dLat,
    dLon,
    dLat,
    offsetMeters,
    bearingRad,
  };
}

/**
 * Standard GCJ-02 -> BD-09 secondary encryption transform.
 */
export function gcj02ToBd09(lon: number, lat: number): Bd09Result {
  const z =
    Math.sqrt(lon * lon + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
  const theta =
    Math.atan2(lat, lon) + 0.000003 * Math.cos(lon * X_PI);
  const bdLon = z * Math.cos(theta) + 0.0065;
  const bdLat = z * Math.sin(theta) + 0.006;

  const dLon = bdLon - lon;
  const dLat = bdLat - lat;

  const radLat = lat * DEG2RAD;
  const eastMeters = dLon * DEG2RAD * WGS84_R * Math.cos(radLat);
  const northMeters = dLat * DEG2RAD * WGS84_R;
  const offsetMeters = Math.hypot(eastMeters, northMeters);

  return {
    lon: bdLon,
    lat: bdLat,
    dLon,
    dLat,
    offsetMeters,
  };
}

export interface SampleCityOffset extends Gcj02Result {
  name: string;
  wgsLon: number;
  wgsLat: number;
}

const CITY_SEEDS: ReadonlyArray<{ name: string; lon: number; lat: number }> = [
  { name: '北京', lon: 116.4074, lat: 39.9042 },
  { name: '上海', lon: 121.4737, lat: 31.2304 },
  { name: '成都', lon: 104.0668, lat: 30.5728 },
  { name: '广州', lon: 113.2644, lat: 23.1291 },
  { name: '乌鲁木齐', lon: 87.6168, lat: 43.8256 },
  { name: '哈尔滨', lon: 126.5349, lat: 45.8038 },
];

export const SAMPLE_CITIES: readonly SampleCityOffset[] = CITY_SEEDS.map((c) => {
  const res = wgs84ToGcj02(c.lon, c.lat);
  return {
    name: c.name,
    wgsLon: c.lon,
    wgsLat: c.lat,
    ...res,
  };
});

/**
 * Deterministic PRNG in [0, 1) using splitmix32 integer mixing (never Math.random).
 */
export function seededRandom(seed: number): number {
  let z = (Math.floor(seed) + 0x9e3779b9) >>> 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
  z = (z ^ (z >>> 16)) >>> 0;
  return z / 4294967296;
}

/**
 * Deterministic 2D random offset vector with components in [-1, 1].
 */
export function seededVector(
  index: number,
  seed = 1337
): { dx: number; dy: number } {
  const u1 = seededRandom(seed * 97 + index * 31 + 1);
  const u2 = seededRandom(seed * 97 + index * 31 + 17);
  const angle = u1 * Math.PI * 2;
  const mag = 0.45 + 0.55 * u2;
  return {
    dx: Math.cos(angle) * mag,
    dy: Math.sin(angle) * mag,
  };
}

/**
 * Multi-frequency smooth sine superposition curve y(x) for wavelength-vs-topology demos.
 */
export function evalMultiSine(x: number, wavelengthScale: number): number {
  const w = Math.max(0.05, wavelengthScale);
  const k = 1 / w;
  return (
    0.52 * Math.sin(k * x * 1.0 + 0.3) +
    0.31 * Math.sin(k * x * 2.15 + 1.1) +
    0.17 * Math.sin(k * x * 3.7 - 0.6)
  );
}

/**
 * Exact analytic derivative d/dx of `evalMultiSine(x, wavelengthScale)`.
 */
export function evalMultiSineSlope(
  x: number,
  wavelengthScale: number
): number {
  const w = Math.max(0.05, wavelengthScale);
  const k = 1 / w;
  return (
    0.52 * k * 1.0 * Math.cos(k * x * 1.0 + 0.3) +
    0.31 * k * 2.15 * Math.cos(k * x * 2.15 + 1.1) +
    0.17 * k * 3.7 * Math.cos(k * x * 3.7 - 0.6)
  );
}
