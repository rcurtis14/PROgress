import { describe, expect, it } from "vitest";
import { fretDistance, markerDots } from "./geometry";

describe("fretDistance", () => {
  it("puts the nut at the start of the string", () => {
    expect(fretDistance(0)).toBe(0);
  });

  it("puts fret 12 halfway along the string", () => {
    expect(fretDistance(12)).toBeCloseTo(0.5);
  });

  it("brings each fret closer to the one before it", () => {
    for (let n = 2; n <= 12; n++) {
      const gap = fretDistance(n) - fretDistance(n - 1);
      const previousGap = fretDistance(n - 1) - fretDistance(n - 2);
      expect(gap).toBeLessThan(previousGap);
    }
  });
});

describe("markerDots", () => {
  it("marks frets 3, 5, 7 and 9 once and fret 12 twice", () => {
    const marked = Array.from({ length: 13 }, (_, fret) => markerDots(fret));
    expect(marked).toEqual([0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 2]);
  });
});
