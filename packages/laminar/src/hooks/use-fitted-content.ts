import { useMemo } from "react";
import {
  normalizeDisplayUnit,
  splitDisplayUnits,
} from "../model/display-units";
import { getMeasurementGlyph } from "../model/text-measurement";
import type { TextStyle } from "react-native";
import { useGlyphMetrics } from "./use-glyph-metrics";

const NO_GLYPHS: readonly string[] = [];

// add known glyph widths so repeat glyphs need no second layout pass
export const useFittedContent = (
  value: string,
  style: TextStyle | undefined,
  styleKey: string,
  enabled: boolean
) => {
  const glyphs = useMemo(
    () =>
      enabled
        ? splitDisplayUnits(
            // the first digit rolls inside a cell as wide as zero
            getMeasurementGlyph(value, style).replace(/[0-9]/, "0")
          ).map(normalizeDisplayUnit)
        : NO_GLYPHS,
    [enabled, style, value]
  );
  const { widths, isReady, captureWidth } = useGlyphMetrics(glyphs, styleKey);
  const contentWidth =
    enabled && isReady
      ? Math.ceil(glyphs.reduce((total, glyph) => total + widths[glyph], 0))
      : undefined;
  const missingGlyphs = isReady
    ? NO_GLYPHS
    : Array.from(new Set(glyphs)).filter((glyph) => widths[glyph] === undefined);

  return { contentWidth, isReady, missingGlyphs, captureWidth };
};
