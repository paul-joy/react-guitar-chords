import { CHAR_WIDTH_EM, FONT_FAMILY, KeyStyle, STROKE_WIDTH } from "./constants";

type KeyProps = {
  x: number;
  style: KeyStyle;
  fill: string;
  stroke: string;
  /** Colour of the label and of the marker. */
  labelColor: string;
  label?: string;
  /** Draw the lite-mode dot. */
  marker?: boolean;
};

/** Shrinks the font so that the label fits inside the key. */
const fitFontSize = (label: string, width: number, fontSize: number) =>
  Math.min(fontSize, (width - 1) / (label.length * CHAR_WIDTH_EM));

export const Key = ({
  x,
  style: { width, height, fontSize, labelY, marker: dot },
  fill,
  stroke,
  labelColor,
  label,
  marker = false,
}: KeyProps) => (
  <g>
    <rect
      x={x}
      y={0}
      width={width}
      height={height}
      fill={fill}
      stroke={stroke}
      strokeWidth={STROKE_WIDTH}
      strokeLinejoin="round"
    />
    {marker && (
      <circle cx={x + width / 2} cy={dot.y} r={dot.radius} fill={labelColor} />
    )}
    {label && (
      <text
        fontSize={fitFontSize(label, width, fontSize)}
        fontFamily={FONT_FAMILY}
        textAnchor="middle"
        fill={labelColor}
        x={x + width / 2}
        y={labelY}
      >
        {label}
      </text>
    )}
  </g>
);
