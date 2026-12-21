/** Lowest and highest MIDI notes of an 88-key piano (A0..C8). */
export const MIDI_MIN = 21;
export const MIDI_MAX = 108;

export const WHITE_KEY_WIDTH = 10;
export const WHITE_KEY_HEIGHT = 50;
export const BLACK_KEY_WIDTH = 6;

/** Outer margin of the keyboard inside the viewBox (keeps strokes inside). */
export const MARGIN = 0.5;
/** Height of the row with octave labels under the keyboard. */
export const OCTAVE_LABEL_ROW = 5;

export const STROKE_WIDTH = 0.5;

export const FONT_FAMILY = "Verdana";
export const OCTAVE_LABEL_FONT_SIZE = 3.5;

export type KeyStyle = {
  width: number;
  height: number;
  fontSize: number;
  /** Baseline of the note label, from the top of the key. */
  labelY: number;
  /** Lite mode: dot on a pressed key. */
  marker: { y: number; radius: number };
};

/** Geometry and label placement of white and black keys. */
export const KEY_STYLE: Record<"white" | "black", KeyStyle> = {
  white: {
    width: WHITE_KEY_WIDTH,
    height: WHITE_KEY_HEIGHT,
    fontSize: 5.5,
    labelY: WHITE_KEY_HEIGHT - 3,
    marker: { y: WHITE_KEY_HEIGHT - 5, radius: 2 },
  },
  black: {
    width: BLACK_KEY_WIDTH,
    height: 32,
    fontSize: 4,
    labelY: 32 - 2.5,
    marker: { y: 32 - 4, radius: 1.6 },
  },
};

/** Approximate Verdana glyph width, in em, used to shrink long labels. */
export const CHAR_WIDTH_EM = 0.65;

/** Sharp note names by pitch class (0 = C). */
export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

/**
 * The black keys, by pitch class: horizontal offset of the key's centre from
 * the seam of the two white keys it sits between. Reproduces the classic
 * keyboard pattern: C#/D# are pushed apart inside the group of two, F#/A#
 * inside the group of three, G# stays centred.
 */
export const BLACK_KEY_OFFSETS: Record<number, number> = {
  1: -1,
  3: 1,
  6: -1.5,
  8: 0,
  10: 1.5,
};

export const DEFAULT_MIN_OCTAVES = 2;
/** Range used when there are no notes to show: C4..B5. */
export const EMPTY_RANGE = { from: 60, to: 83 };
