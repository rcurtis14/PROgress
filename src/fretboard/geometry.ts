/**
 * How far fret `n` sits from the nut, as a fraction of the whole string.
 *
 * Each fret raises the pitch by one semitone, which means shortening the string
 * by the same ratio every time (the twelfth root of 2). That is why frets get
 * closer together up the neck, and why fret 12 is exactly halfway.
 */
export function fretDistance(n: number): number {
  return 1 - 2 ** (-n / 12);
}

/** Dots on the neck: one at most marked frets, two at the octave. */
export function markerDots(fret: number): 0 | 1 | 2 {
  if (fret === 12) return 2;
  return [3, 5, 7, 9].includes(fret) ? 1 : 0;
}
