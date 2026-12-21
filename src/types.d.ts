export type ThemeType = {
  primaryColor: string;
  textColor: string;
  fretPositionColor: string;
  /** Piano: fill of the white keys. Default "transparent". */
  whiteKeyColor?: string;
  /** Piano: fill of the black keys. Default `primaryColor`. */
  blackKeyColor?: string;
  /** Piano: fill of a pressed key. Default `fretPositionColor`. */
  highlightColor?: string;
  /** Piano: note label on a pressed key. Default `textColor`. */
  highlightTextColor?: string;
};
