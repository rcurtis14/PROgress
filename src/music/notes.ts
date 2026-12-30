/** The twelve notes, one semitone (one fret) apart. After B, C comes round again. */
export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export type NoteName = (typeof NOTE_NAMES)[number];

export interface Note {
  name: NoteName;
  /** Which C-to-B group the note is in. Middle C is C4, and the B just below it is B3. */
  octave: number;
}

/**
 * The note you hear when you play `string` at `fret`, in standard tuning.
 *
 * Strings count from 0 (low E) to 5 (high E). Fret 0 is the open string.
 * The open strings are E2, A2, D3, G3, B3 and E4.
 */
export function noteAt(string: number, fret: number): Note {
  throw new Error(`noteAt(${string}, ${fret}) is not written yet`);
}
