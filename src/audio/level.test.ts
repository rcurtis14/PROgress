import { describe, expect, it } from "vitest";
import { loudnessDb, meterPosition } from "./level";

const sine = (amplitude: number) =>
  Float32Array.from({ length: 4800 }, (_, i) => amplitude * Math.sin((2 * Math.PI * 100 * i) / 48000));

describe("loudnessDb", () => {
  it("reports silence as negative infinity", () => {
    expect(loudnessDb(new Float32Array(1024))).toBe(-Infinity);
    expect(loudnessDb(new Float32Array(0))).toBe(-Infinity);
  });

  it("puts a full-scale sine wave about 3 dB below the maximum", () => {
    expect(loudnessDb(sine(1))).toBeCloseTo(-3.01, 1);
  });

  it("drops about 6 dB when the amplitude halves", () => {
    expect(loudnessDb(sine(1)) - loudnessDb(sine(0.5))).toBeCloseTo(6.02, 1);
  });
});

describe("meterPosition", () => {
  it("maps the floor to 0 and the maximum to 1", () => {
    expect(meterPosition(-60)).toBe(0);
    expect(meterPosition(-30)).toBe(0.5);
    expect(meterPosition(0)).toBe(1);
  });

  it("stays in range for silence and for sounds past the limits", () => {
    expect(meterPosition(-Infinity)).toBe(0);
    expect(meterPosition(6)).toBe(1);
  });
});
