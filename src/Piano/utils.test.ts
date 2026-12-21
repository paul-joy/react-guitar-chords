import { describe, expect, it } from "vitest";
import {
  getAutoRange,
  getKeyLayout,
  isBlackKey,
  midiToName,
  normalizeMidi,
  normalizeMinOctaves,
  snapRangeToWhiteKeys,
} from "./utils";

describe("isBlackKey", () => {
  it("is correct for all 12 pitch classes", () => {
    const expected = [false, true, false, true, false, false, true, false, true, false, true, false];
    for (let pc = 0; pc < 12; pc++) {
      expect(isBlackKey(60 + pc)).toBe(expected[pc]);
      expect(isBlackKey(24 + pc)).toBe(expected[pc]);
    }
  });
});

describe("normalizeMidi", () => {
  it("removes duplicates and sorts", () => {
    expect(normalizeMidi([67, 60, 64, 60, 67])).toEqual([60, 64, 67]);
  });
  it("drops values outside 21..108", () => {
    expect(normalizeMidi([20, 21, 108, 109, -5, 0, 200])).toEqual([21, 108]);
  });
  it("drops non-integers and non-numbers", () => {
    expect(normalizeMidi([60.5, 61, NaN, Infinity, "62" as unknown as number])).toEqual([61]);
  });
  it("handles empty and missing input", () => {
    expect(normalizeMidi([])).toEqual([]);
    expect(normalizeMidi(undefined)).toEqual([]);
  });
});

describe("getAutoRange", () => {
  it("pads C3 E3 G3 to two octaves: C3..B4", () => {
    expect(getAutoRange([48, 52, 55])).toEqual({ from: 48, to: 71 });
  });
  it("covers Bb2 C4 Eb4 G4 with C2..B4", () => {
    expect(getAutoRange([46, 60, 63, 67])).toEqual({ from: 36, to: 71 });
  });
  it("uses C4..B5 for empty input", () => {
    expect(getAutoRange([])).toEqual({ from: 60, to: 83 });
  });
  it("respects minOctaves", () => {
    expect(getAutoRange([60, 64, 67], 1)).toEqual({ from: 60, to: 71 });
    expect(getAutoRange([60, 64, 67], 3)).toEqual({ from: 60, to: 95 });
  });
  it("is the same for inversions within the same octaves", () => {
    expect(getAutoRange([48, 52, 55])).toEqual(getAutoRange([52, 55, 60]));
  });
  it("pads downwards near the top of the keyboard", () => {
    // E7 G#7 B7: C7..B8 would pass C8, so the extra octave goes below
    expect(getAutoRange([100, 104, 107])).toEqual({ from: 84, to: 108 });
    expect(getAutoRange([108])).toEqual({ from: 84, to: 108 });
  });
  it("treats minOctaves below 1 as 1", () => {
    expect(getAutoRange([60, 64, 67], 0)).toEqual({ from: 60, to: 71 });
    expect(getAutoRange([60, 64, 67], 0.5)).toEqual({ from: 60, to: 71 });
    expect(getAutoRange([60, 64, 67], NaN)).toEqual({ from: 60, to: 83 });
  });
  it("stays inside the piano range", () => {
    expect(getAutoRange([21, 108])).toEqual({ from: 21, to: 108 });
  });
});

describe("snapRangeToWhiteKeys", () => {
  it("widens black-key edges to the neighbouring white keys", () => {
    expect(snapRangeToWhiteKeys({ from: 61, to: 70 })).toEqual({ from: 60, to: 71 });
    expect(snapRangeToWhiteKeys({ from: 66, to: 78 })).toEqual({ from: 65, to: 79 });
  });
  it("keeps white-key edges", () => {
    expect(snapRangeToWhiteKeys({ from: 60, to: 71 })).toEqual({ from: 60, to: 71 });
  });
  it("orders, rounds and clamps the bounds", () => {
    expect(snapRangeToWhiteKeys({ from: 72.2, to: 59.6 })).toEqual({ from: 60, to: 72 });
    expect(snapRangeToWhiteKeys({ from: 0, to: 200 })).toEqual({ from: 21, to: 108 });
  });
});

describe("normalizeMinOctaves", () => {
  it("floors, keeps at least 1, defaults non-finite to 2", () => {
    expect(normalizeMinOctaves(3.7)).toBe(3);
    expect(normalizeMinOctaves(-2)).toBe(1);
    expect(normalizeMinOctaves(Infinity)).toBe(2);
    expect(normalizeMinOctaves(undefined)).toBe(2);
  });
});

describe("getKeyLayout", () => {
  const keys = getKeyLayout({ from: 60, to: 71 });

  it("has 7 white and 5 black keys in C4..B4", () => {
    expect(keys).toHaveLength(12);
    expect(keys.filter((k) => !k.isBlack)).toHaveLength(7);
    expect(keys.filter((k) => k.isBlack)).toHaveLength(5);
  });
  it("has increasing x coordinates", () => {
    for (let i = 1; i < keys.length; i++) {
      expect(keys[i].x).toBeGreaterThan(keys[i - 1].x);
    }
  });
  it("places white keys 10 units apart from 0", () => {
    expect(keys.filter((k) => !k.isBlack).map((k) => k.x)).toEqual([0, 10, 20, 30, 40, 50, 60]);
  });
  it("places black keys off-centre in the classic pattern", () => {
    const center = (midi: number) => keys.find((k) => k.midi === midi)!.x + 3;
    expect(center(61)).toBeLessThan(10); // C# left of C|D seam
    expect(center(63)).toBeGreaterThan(20); // D# right of D|E seam
    expect(center(66)).toBeLessThan(40); // F# left of F|G seam
    expect(center(68)).toBe(50); // G# centred
    expect(center(70)).toBeGreaterThan(60); // A# right of A|B seam
  });
});

describe("midiToName", () => {
  it("returns sharp names", () => {
    expect(midiToName(60)).toBe("C");
    expect(midiToName(61)).toBe("C#");
    expect(midiToName(70)).toBe("A#");
    expect(midiToName(47)).toBe("B");
  });
});
