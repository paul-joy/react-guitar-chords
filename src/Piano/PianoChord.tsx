import { defaultTheme } from "../constants";
import { ThemeType } from "../types";
import { Key } from "./Key";
import {
  FONT_FAMILY,
  KEY_STYLE,
  MARGIN,
  OCTAVE_LABEL_FONT_SIZE,
  OCTAVE_LABEL_ROW,
  WHITE_KEY_HEIGHT,
  WHITE_KEY_WIDTH,
} from "./constants";
import {
  PianoRange,
  getAutoRange,
  getKeyLayout,
  isFiniteRange,
  midiToName,
  midiToOctave,
  normalizeMidi,
  pitchClass,
  snapRangeToWhiteKeys,
} from "./utils";

export type { PianoRange } from "./utils";

export type PianoChordType = {
  /** MIDI numbers of the pressed notes (21..108); order and duplicates don't matter. */
  midi: number[];
  /** Note labels, matched to `midi` by index; built from `midi` when absent. */
  notes?: string[];
};

export interface PianoChordProps {
  chord: PianoChordType | null | undefined;
  theme?: ThemeType;
  /** Hide note and octave labels; pressed keys get a dot instead. */
  lite?: boolean;
  /**
   * Fixed range, drawn exactly (edges snapped to white keys). Notes outside it
   * are not shown; a warning is logged in development. Computed from the notes
   * when absent or when a bound is not a finite number.
   */
  range?: PianoRange;
  /** Minimum width of the automatic range, in octaves. Default 2. */
  minOctaves?: number;
  /** Accessible name of the SVG, e.g. "Cm7/Bb". */
  title?: string;
  /**
   * Fixed scale: width of one white key, in CSS pixels. The SVG gets explicit
   * `width` and `height`, so every range is drawn at the same key height and
   * label size. Without it (or when it is not a finite number > 0) the SVG is
   * `width="100%"` and its size comes from the container.
   */
  keyWidth?: number;
}

/** Label per note: `notes[i]` when given; the first one wins for duplicates. */
const getLabels = ({ midi, notes }: PianoChordType) => {
  const labels = new Map<number, string>();
  midi.forEach((note, index) => {
    const label = notes?.[index];
    if (label && !labels.has(note)) labels.set(note, label);
  });
  return labels;
};

// Bundlers replace `process.env.NODE_ENV`; keep the expression literal.
declare const process: { env: { NODE_ENV?: string } };
const isDev = () =>
  typeof process !== "undefined" && process.env.NODE_ENV !== "production";

let warned: Set<string> | undefined;

/** Dev-only, once per case: pressed notes that fall outside a fixed range. */
const warnHiddenNotes = (midi: number[], { from, to }: PianoRange) => {
  if (!isDev()) return;
  const hidden = midi.filter((note) => note < from || note > to);
  if (hidden.length === 0) return;
  const message = `PianoChord: notes ${hidden.join(", ")} are outside range ${from}..${to} and are not shown.`;
  warned ??= new Set();
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
};

export const PianoChord = ({
  chord,
  theme = defaultTheme,
  lite = false,
  range,
  minOctaves,
  title,
  keyWidth,
}: PianoChordProps) => {
  if (!chord) return null;

  const {
    primaryColor,
    textColor,
    fretPositionColor,
    whiteKeyColor = "transparent",
    blackKeyColor = primaryColor,
    highlightColor = fretPositionColor,
    highlightTextColor = textColor,
  } = theme;

  const midi = normalizeMidi(chord.midi);
  const pressed = new Set(midi);
  const labels = lite ? undefined : getLabels(chord);

  const fixedRange = isFiniteRange(range) ? range : undefined;
  const drawn = snapRangeToWhiteKeys(fixedRange ?? getAutoRange(midi, minOctaves));
  if (fixedRange) warnHiddenNotes(midi, drawn);

  // White keys first, so black keys are painted on top of them.
  const keys = getKeyLayout(drawn).sort(
    (a, b) => Number(a.isBlack) - Number(b.isBlack),
  );
  const whiteKeys = keys.filter((key) => !key.isBlack);

  const width = whiteKeys.length * WHITE_KEY_WIDTH + 2 * MARGIN;
  const height = WHITE_KEY_HEIGHT + 2 * MARGIN + (lite ? 0 : OCTAVE_LABEL_ROW);

  // Fixed scale: pixel size = viewBox size × (keyWidth / WHITE_KEY_WIDTH),
  // rounded to 0.01 px to keep float noise (136.07999999999998) out of the markup.
  const toPx = (units: number, keyPx: number) =>
    Math.round((units * keyPx * 100) / WHITE_KEY_WIDTH) / 100;
  const size =
    keyWidth !== undefined && Number.isFinite(keyWidth) && keyWidth > 0
      ? { width: toPx(width, keyWidth), height: toPx(height, keyWidth) }
      : { width: "100%" };

  return (
    <svg
      {...size}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMinYMin meet"
      viewBox={`0 0 ${width} ${height}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <g transform={`translate(${MARGIN}, ${MARGIN})`}>
        {keys.map(({ midi: note, x, isBlack }) => {
          const isPressed = pressed.has(note);
          return (
            <Key
              key={note}
              x={x}
              style={KEY_STYLE[isBlack ? "black" : "white"]}
              fill={
                isPressed
                  ? highlightColor
                  : isBlack
                    ? blackKeyColor
                    : whiteKeyColor
              }
              stroke={primaryColor}
              labelColor={highlightTextColor}
              label={
                labels && isPressed
                  ? (labels.get(note) ?? midiToName(note))
                  : undefined
              }
              marker={lite && isPressed}
            />
          );
        })}
        {!lite &&
          whiteKeys
            .filter(({ midi: note }) => pitchClass(note) === 0)
            .map(({ midi: note, x }) => (
              <text
                key={note}
                fontSize={OCTAVE_LABEL_FONT_SIZE}
                fontFamily={FONT_FAMILY}
                textAnchor="middle"
                fill={primaryColor}
                x={x + WHITE_KEY_WIDTH / 2}
                y={WHITE_KEY_HEIGHT + OCTAVE_LABEL_ROW - 1}
              >
                {`C${midiToOctave(note)}`}
              </text>
            ))}
      </g>
    </svg>
  );
};
