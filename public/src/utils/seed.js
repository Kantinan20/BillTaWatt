/**
 * seed.js — Deterministic pseudo-random number generator
 * Used to produce consistent mock data across renders.
 */

/**
 * Create a seeded PRNG that returns values in [0, 1).
 * @param {number} s - Seed value
 * @returns {() => number}
 */
export function seed(s) {
  let x = s;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}

/**
 * Generate an array of seeded random numbers.
 * @param {number} n    - Length of array
 * @param {number} min  - Minimum value (inclusive)
 * @param {number} max  - Maximum value (inclusive)
 * @param {number} s    - Seed value
 * @returns {number[]}
 */
export function seededArr(n, min, max, s) {
  const r = seed(s);
  return Array.from({ length: n }, () => +(r() * (max - min) + min).toFixed(2));
}
