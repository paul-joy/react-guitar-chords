import {
  BLACK_KEY_OFFSETS,
  BLACK_KEY_WIDTH,
  DEFAULT_MIN_OCTAVES,
  EMPTY_RANGE,
  MIDI_MAX,
  MIDI_MIN,
  NOTE_NAMES,
  WHITE_KEY_WIDTH,
} from "./constants";

/** MIDI range, inclusive. */
export type PianoRange = { from: number; to: number };

export type KeyLayout = {
  midi: number;
  /** Left edge of the key, in viewBox units, from the first white key. */
  x: number;
  isBlack: boolean;
};

export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12;

export const isValidMidi = (midi: unknown): midi is number =>
  typeof midi === "number" &&
  Number.isInteger(midi) &&
  midi >= MIDI_MIN &&
  midi <= MIDI_MAX;

export const isBlackKey = (midi: number) => pitchClass(midi) in BLACK_KEY_OFFSETS;

/** Sharp note name without octave: 60 -> "C", 61 -> "C#". */
export const midiToName = (midi: number) => NOTE_NAMES[pitchClass(midi)];

/** Scientific octave number: 60 -> 4. */
export const midiToOctave = (midi: number) => Math.floor(midi / 12) - 1;

/** Drops duplicates, non-integers and notes outside 21..108; sorts ascending. */
export const normalizeMidi = (midi: readonly number[] | null | undefined) =>
  Array.from(new Set((midi ?? []).filter(isValidMidi))).sort((a, b) => a - b);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Minimum octave count for the automatic range: whole octaves, at least 1;
 * non-finite values fall back to the default.
 */
export const normalizeMinOctaves = (minOctaves?: number) =>
  minOctaves !== undefined && Number.isFinite(minOctaves)
    ? Math.max(1, Math.floor(minOctaves))
    : DEFAULT_MIN_OCTAVES;

/**
 * Whole octaves C..B covering the notes, padded to `minOctaves`: upwards, or
 * downwards where the top of the keyboard (C8) is reached. Empty input gives
 * C4..B5. The result stays inside the piano range.
 */
export const getAutoRange = (
  midi: readonly number[],
  minOctaves?: number,
): PianoRange => {
  const notes = normalizeMidi(midi);
  if (notes.length === 0) return { ...EMPTY_RANGE };

  const span = normalizeMinOctaves(minOctaves) * 12;
  let from = notes[0] - pitchClass(notes[0]);
  const last = notes[notes.length - 1];
  let to = last - pitchClass(last) + 11;

  if (to - from + 1 < span) to = from + span - 1;
  to = Math.min(to, MIDI_MAX);
  const missing = span - (to - from + 1);
  if (missing > 0) from -= Math.ceil(missing / 12) * 12;

  return { from: Math.max(from, MIDI_MIN), to };
};

/** Both bounds are finite numbers. */
export const isFiniteRange = (range: PianoRange | null | undefined): range is PianoRange =>
  !!range && Number.isFinite(range.from) && Number.isFinite(range.to);

/**
 * Makes a range drawable: integer bounds in ascending order, inside the
 * piano range, with black-key edges widened to the neighbouring white keys.
 * Expects finite bounds (see `isFiniteRange`).
 */
export const snapRangeToWhiteKeys = ({ from, to }: PianoRange): PianoRange => {
  let lo = clamp(Math.round(Math.min(from, to)), MIDI_MIN, MIDI_MAX);
  let hi = clamp(Math.round(Math.max(from, to)), MIDI_MIN, MIDI_MAX);
  if (isBlackKey(lo)) lo -= 1;
  if (isBlackKey(hi)) hi += 1;
  return { from: lo, to: hi };
};

/**
 * Position of every key of a range snapped with `snapRangeToWhiteKeys`,
 * in ascending MIDI order.
 */
export const getKeyLayout = ({ from, to }: PianoRange): KeyLayout[] => {
  const keys: KeyLayout[] = [];
  let whiteIndex = 0;

  for (let midi = from; midi <= to; midi++) {
    if (isBlackKey(midi)) {
      const seam = whiteIndex * WHITE_KEY_WIDTH;
      const center = seam + BLACK_KEY_OFFSETS[pitchClass(midi)];
      keys.push({ midi, x: center - BLACK_KEY_WIDTH / 2, isBlack: true });
    } else {
      keys.push({ midi, x: whiteIndex * WHITE_KEY_WIDTH, isBlack: false });
      whiteIndex++;
    }
  }

  return keys;
};
