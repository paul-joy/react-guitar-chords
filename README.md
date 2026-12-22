## @paul-joy/react-guitar-chords

A lightweight React library to render SVG guitar, ukulele and piano chord diagrams. Inspired by `@tombatossals/react-chords` and modernized for React 19 with ESM/CJS builds and TypeScript types.

### Install

```bash
npm i @paul-joy/react-guitar-chords
# or
yarn add @paul-joy/react-guitar-chords
# or
pnpm add @paul-joy/react-guitar-chords
# or
bun add @paul-joy/react-guitar-chords
```

Requires React 19 in your app.

### Quick start

```tsx
import React from "react";
import Chord from "@paul-joy/react-guitar-chords";

const instrument = {
  tunings: { standard: ["E", "A", "D", "G", "B", "E"] },
  strings: 6,
  fretsOnChord: 5,
};

// Example: A minor (positions are from low-E to high-e; -1 = muted)
const chord = {
  frets: [0, 0, 2, 2, 1, 0],
  fingers: [0, 0, 3, 2, 1, 0],
  barres: [],
  baseFret: 1,
};

export default function Example() {
  return <Chord chord={chord} instrument={instrument} />;
}
```

### Barre chords

```tsx
const eMajorBarreOn7 = {
  frets: [7, 9, 9, 8, 7, 7],
  fingers: [1, 3, 4, 2, 1, 1],
  barres: [7],
  capo: true,
  baseFret: 1,
};

<Chord chord={eMajorBarreOn7} instrument={instrument} />;
```

### Lite mode and theming

```tsx
// Minimal rendering (hides labels and extras)
<Chord chord={chord} instrument={instrument} lite />;

// Customize colors
const theme = {
  primaryColor: "#222",
  textColor: "#fff",
  fretPositionColor: "#888",
};

<Chord chord={chord} instrument={instrument} theme={theme} />;
```

### Piano chords

`PianoChord` draws a piano keyboard and highlights the pressed keys. Notes are MIDI numbers (21–108, `60` = C4); order and duplicates don't matter.

```tsx
import { PianoChord } from "@paul-joy/react-guitar-chords";

// C major: C3 E3 G3 C4
<PianoChord chord={{ midi: [48, 52, 55, 60] }} />;

// Cm7/Bb with your own note names (matched to `midi` by index)
<PianoChord
  chord={{ midi: [46, 60, 63, 67, 70], notes: ["Bb", "C", "Eb", "G", "Bb"] }}
  title="Cm7/Bb"
  theme={theme}
/>;

// Fixed range, no labels
<PianoChord chord={{ midi: [60, 64, 67] }} range={{ from: 60, to: 83 }} lite />;
```

By default the SVG is `width="100%"`: its size comes from the container, so a wider range is drawn smaller.

#### Fixed scale

Pass `keyWidth` (width of one white key, in CSS pixels) to draw every chord at the same scale: the SVG gets explicit `width` and `height`, the keyboard height and label size are the same for any range, and the width grows with the number of white keys. Scrolling or clipping a wide keyboard is up to your app, for example:

```tsx
<div style={{ overflowX: "auto" }}>
  <PianoChord chord={{ midi: [36, 48, 52, 55, 64, 72] }} keyWidth={24} />
</div>
```

If the scrolling wrapper is a flex item, give it `min-width: 0` so it can be narrower than the keyboard; if the SVG itself is a flex item, give it `flex-shrink: 0` so it keeps its size. A global rule such as `svg { max-width: 100% }` would shrink the width while the height stays fixed, so exclude the keyboard from it (e.g. `max-width: none`).

By default the range starts at the C of the lowest note's octave and ends at the B of the highest note's octave, padded upwards to `minOctaves` (downwards near the top of the keyboard, C8). `minOctaves` is rounded down, at least 1. Inversions of one chord therefore keep the same width. With no valid notes the range is C4–B5.

| Prop         | Type                                           | Default        | Description                                                                 |
| ------------ | ---------------------------------------------- | -------------- | --------------------------------------------------------------------------- |
| `chord`      | `{ midi: number[]; notes?: string[] } \| null` | —              | Pressed notes. `null`/`undefined` renders nothing.                          |
| `theme`      | `ThemeType`                                    | same as `Chord` | Colors, see below.                                                         |
| `lite`       | `boolean`                                      | `false`        | Hide note names and octave labels; pressed keys get a dot instead.          |
| `range`      | `{ from: number; to: number }`                 | automatic      | Fixed MIDI range, inclusive, drawn exactly. Black-key edges widen to the next white key. Notes outside it are not shown (dev warning). |
| `minOctaves` | `number`                                       | `2`            | Minimum width of the automatic range, in octaves.                          |
| `title`      | `string`                                       | —              | Accessible name: adds `role="img"` and `<title>` to the SVG. Without it the SVG is `aria-hidden`. |
| `keyWidth`   | `number`                                       | —              | Fixed scale: white-key width in CSS px. Sets the SVG's `width`/`height` in px (viewBox size × `keyWidth / 10`, rounded to 0.01 px). Ignored unless a finite number > 0; then the SVG is `width="100%"`. |

Pressed keys show their name (`notes[i]`, or a sharp name such as `C#`). Each C gets a small octave label (`C3`, `C4`) under the keyboard.

#### Piano theme fields

`PianoChord` takes the same `theme` as `Chord`. Key outlines use `primaryColor`. These optional fields are used by the piano only:

| Field                | Default             | Used for                    |
| -------------------- | ------------------- | --------------------------- |
| `whiteKeyColor`      | `"transparent"`     | Fill of white keys          |
| `blackKeyColor`      | `primaryColor`      | Fill of black keys          |
| `highlightColor`     | `fretPositionColor` | Fill of pressed keys        |
| `highlightTextColor` | `textColor`         | Note name on a pressed key  |

If `fretPositionColor` is close to `primaryColor`, pressed black keys differ from the others mainly by their label (or dot in `lite`). For a clearer highlight pass a distinct `highlightColor`, such as your accent color. In narrow containers (a few rem wide) prefer `lite`: the dots stay visible where note names get too small to read.

### API

- **Default export**: `Chord`
- **Named exports**: `PianoChord` (see [Piano chords](#piano-chords)); types `ThemeType`, `PianoChordProps`, `PianoChordType`, `PianoRange`

- **Props**
  - **chord**: object describing the fingering
    - `frets: number[]` — fret per string, from low‑E to high‑e; `0` = open, `-1` = muted
    - `barres?: number[]` — fret numbers that are barred
    - `capo?: boolean` — show capo style on the first barre (if any)
    - `fingers?: number[]` — finger numbers per string
    - `baseFret: number` — base fret index for display (1 = nut)
  - **instrument**: object describing the instrument layout
    - `tunings.standard: string[]` — e.g. `["E","A","D","G","B","E"]`
    - `strings: number` — number of strings
    - `fretsOnChord: number` — how many frets to render in the viewport
  - **lite?**: boolean — simplified rendering
  - **theme?**: object — colors used for rendering
    - `primaryColor: string`
    - `textColor: string`
    - `fretPositionColor: string`

TypeScript helper types (simplified):

```ts
type ChordType = {
  frets: number[];
  barres?: number[];
  capo?: boolean;
  fingers?: number[];
  baseFret: number;
};

type InstrumentType = {
  tunings: { standard: string[] };
  strings: number;
  fretsOnChord: number;
};

type ThemeType = {
  primaryColor: string;
  textColor: string;
  fretPositionColor: string;
  // piano only, all optional
  whiteKeyColor?: string;
  blackKeyColor?: string;
  highlightColor?: string;
  highlightTextColor?: string;
};
```

### Import styles

```js
// ESM
import Chord, { PianoChord } from "@paul-joy/react-guitar-chords";

// CommonJS
const Chord = require("@paul-joy/react-guitar-chords").default;
const { PianoChord } = require("@paul-joy/react-guitar-chords");
```

### License

MIT © paul-joy
