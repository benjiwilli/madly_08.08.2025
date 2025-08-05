/**
 * Units conversion utilities.
 * Engine uses decimals for rates; UI uses percentages.
 * This module centralizes conversions and basic guards.
 */

/**
 * Convert a UI percentage (e.g., 7.5 for 7.5%) to engine decimal (0.075).
 * Accepts null/undefined and returns them unchanged for safe piping.
 * @param {number|null|undefined} pct
 * @returns {number|null|undefined}
 */
export function toEnginePercent(pct) {
  if (pct === null || pct === undefined) return pct;
  return pct / 100;
}

/**
 * Convert an engine decimal (e.g., 0.075) to UI percentage (7.5).
 * Accepts null/undefined and returns them unchanged for safe piping.
 * @param {number|null|undefined} dec
 * @returns {number|null|undefined}
 */
export function toUiPercent(dec) {
  if (dec === null || dec === undefined) return dec;
  return dec * 100;
}

/**
 * Ensure number coercion with default if invalid.
 * @param {any} v
 * @param {number} def
 * @returns {number}
 */
export function num(v, def = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
}

/**
 * Clamp a number between min and max.
 * @param {number} v
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
