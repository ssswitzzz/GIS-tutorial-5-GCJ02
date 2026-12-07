export type EasingFn = (x: number) => number;

/** Clamp a numeric value to [0, 1]. */
export function clamp01(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x;
}

export const linear: EasingFn = (x) => clamp01(x);

export const easeInCubic: EasingFn = (x) => {
  const t = clamp01(x);
  return t * t * t;
};

export const easeOutCubic: EasingFn = (x) => {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
};

export const easeInOutCubic: EasingFn = (x) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const easeOutQuart: EasingFn = (x) => {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
};

export const easeInOutQuart: EasingFn = (x) => {
  const t = clamp01(x);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
};

/** Normalized progress in [0, 1] over [startSec, endSec]. */
export function progress(
  t: number,
  startSec: number,
  endSec: number,
  easing: EasingFn = linear
): number {
  if (endSec <= startSec) {
    return t >= endSec ? 1 : 0;
  }
  return easing(clamp01((t - startSec) / (endSec - startSec)));
}

/** Deterministic linear interpolation between `from` and `to` over [startSec, endSec]. */
export function interp(
  t: number,
  startSec: number,
  endSec: number,
  from: number,
  to: number,
  easing: EasingFn = linear
): number {
  const p = progress(t, startSec, endSec, easing);
  return from + (to - from) * p;
}

/**
 * Monotonic opacity envelope that stays 0 outside [inStart, outEnd],
 * fades 0 -> 1 over [inStart, inEnd], holds 1 over [inEnd, outStart],
 * and fades 1 -> 0 over [outStart, outEnd].
 */
export function fadeInOut(
  t: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  easing: EasingFn = easeInOutCubic
): number {
  if (t <= inStart || t >= outEnd) {
    return 0;
  }
  if (t < inEnd) {
    return progress(t, inStart, inEnd, easing);
  }
  if (t <= outStart) {
    return 1;
  }
  return 1 - progress(t, outStart, outEnd, easing);
}
