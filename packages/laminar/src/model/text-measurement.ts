import type { TextStyle } from "react-native";

// list every style value that can change a glyph width
export const getTextMeasurementKey = (
  style: TextStyle | undefined,
  className?: string
) =>
  JSON.stringify([
    className,
    style?.fontFamily,
    style?.fontSize,
    style?.fontStyle,
    style?.fontWeight,
    style?.fontVariant,
    style?.letterSpacing,
    style?.lineHeight,
    style?.includeFontPadding,
    style?.textTransform,
    style?.writingDirection,
  ]);

// tabular digits share one width so one measurement covers all ten
export const getMeasurementGlyph = (
  value: string,
  style: TextStyle | undefined
) =>
  style?.fontVariant?.includes("tabular-nums")
    ? value.replace(/[0-9]/g, "0")
    : value;
