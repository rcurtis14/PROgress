import { describe, expect, it } from "vitest";
import { noteAt } from "./notes";

const show = (string: number, fret: number) => {
  const { name, octave } = noteAt(string, fret);
  return `${name}${octave}`;
};

// Work down this file from the top. Each group adds one idea.

describe("1. open strings", () => {
  it.each([
    [0, "E2"],
    [1, "A2"],
    [2, "D3"],
    [3, "G3"],
    [4, "B3"],
    [5, "E4"],
  ])("string %i is %s", (string, expected) => {
    expect(show(string, 0)).toBe(expected);
  });
});

describe("2. each fret goes up one note", () => {
  it("climbs the low E string", () => {
    expect([1, 2, 3, 4, 5].map((fret) => show(0, fret))).toEqual(["F2", "F#2", "G2", "G#2", "A2"]);
  });
});

describe("3. after B comes C, one octave higher", () => {
  it("crosses from B to C", () => {
    expect(show(4, 0)).toBe("B3");
    expect(show(4, 1)).toBe("C4");
    expect(show(1, 2)).toBe("B2");
    expect(show(1, 3)).toBe("C3");
  });
});

describe("4. the whole neck, checked against how guitars work", () => {
  it("repeats the open string one octave up at fret 12", () => {
    for (let string = 0; string < 6; string++) {
      const open = noteAt(string, 0);
      expect(noteAt(string, 12)).toEqual({ name: open.name, octave: open.octave + 1 });
    }
  });

  it("agrees with the way you tune by ear", () => {
    // Fret 5 matches the next open string, except G to B, which is fret 4.
    // The same must hold all the way up the neck.
    [5, 5, 5, 4, 5].forEach((tuningFret, string) => {
      for (let fret = 0; fret + tuningFret <= 12; fret++) {
        expect(noteAt(string, fret + tuningFret)).toEqual(noteAt(string + 1, fret));
      }
    });
  });

  it("names every note on the A string", () => {
    const names = Array.from({ length: 13 }, (_, fret) => show(1, fret));
    expect(names.join(" ")).toBe("A2 A#2 B2 C3 C#3 D3 D#3 E3 F3 F#3 G3 G#3 A3");
  });
});

describe("5. places that don't exist", () => {
  it.each([
    ["a string below the low E", -1, 0],
    ["a seventh string", 6, 0],
    ["a negative fret", 0, -1],
    ["half a fret", 0, 1.5],
  ])("throws a RangeError for %s", (_, string, fret) => {
    expect(() => noteAt(string, fret)).toThrow(RangeError);
  });
});
