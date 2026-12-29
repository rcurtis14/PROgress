/** Quietest level the meter shows, in decibels. 0 dB is the loudest possible. */
export const FLOOR_DB = -60;

/**
 * Loudness of a block of samples, in decibels.
 *
 * Samples swing between -1 and 1, so a plain average would come out near zero.
 * Squaring them first (root mean square, or RMS) measures energy instead.
 */
export function loudnessDb(samples: Float32Array): number {
  if (samples.length === 0) return -Infinity;
  let sum = 0;
  for (const s of samples) sum += s * s;
  return 20 * Math.log10(Math.sqrt(sum / samples.length));
}

/** Converts decibels to a meter position from 0 (silent) to 1 (full). */
export function meterPosition(db: number): number {
  return Math.min(1, Math.max(0, 1 - db / FLOOR_DB));
}
