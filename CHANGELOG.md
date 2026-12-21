## Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project adheres to Semantic Versioning.

### [Unreleased]

### [2.2.0] - 2026-12-21

#### Added

- `PianoChord` named export: SVG piano keyboard with the pressed keys of a chord highlighted (`chord.midi`, optional `chord.notes` labels, automatic or fixed `range`, `minOctaves`, `lite`, `title`); in `lite` mode pressed keys are marked with a dot
- Optional `ThemeType` fields for the piano: `whiteKeyColor`, `blackKeyColor`, `highlightColor`, `highlightTextColor` (existing themes keep working)
- `ThemeType` and the piano types are exported from the package entry

### [2.1.0] - 2025-11-06

#### Added

- README with install and usage examples

#### Chore

- Prepare for npm publish (metadata tweaks)

### [2.0.0] - 2025-11-06

#### Changed

- BREAKING: Updated React dependency to v19 (aligns with React 19 ecosystem)
- Bump package version to v2

### [1.0.0] - 2025-02-20

#### Added

- React component to render SVG guitar chord diagrams (`Chord` default export)
- TypeScript support and published type declarations
- Themable UI via `theme` prop (`primaryColor`, `textColor`, `fretPositionColor`)
- "Lite" rendering mode via `lite` prop

#### Notes

- Initial public release

[Unreleased]: https://github.com/paul-joy/react-guitar-chords/compare/v2.2.0...HEAD
[2.2.0]: https://github.com/paul-joy/react-guitar-chords/releases/tag/v2.2.0
[2.1.0]: https://github.com/paul-joy/react-guitar-chords/releases/tag/v2.1.0
[2.0.0]: https://github.com/paul-joy/react-guitar-chords/releases/tag/v2.0.0
[1.0.0]: https://github.com/paul-joy/react-guitar-chords/releases/tag/v1.0.0
