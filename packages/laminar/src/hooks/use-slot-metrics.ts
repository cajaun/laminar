import { useCallback, useMemo, useState } from "react";
import {
  StyleSheet,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { getTextMeasurementKey } from "../model/text-measurement";

const MIN_SLOT_HEIGHT = 12;
// match the native line box when callers give only a font size
const LINE_HEIGHT_RATIO = 1.18;

const clampSlotHeight = (height: number) =>
  Math.max(MIN_SLOT_HEIGHT, Math.ceil(height));

// size every lane from one line box and move letter spacing between lanes
export const useSlotMetrics = (
  textStyle: StyleProp<TextStyle> | undefined,
  fontSize: number | undefined,
  className: string | undefined
) => {
  const flattenedStyle = useMemo(
    () => StyleSheet.flatten(textStyle) ?? {},
    [textStyle]
  );
  const resolvedFontSize = flattenedStyle.fontSize ?? fontSize;
  const measurementKey = getTextMeasurementKey(
    { ...flattenedStyle, fontSize: resolvedFontSize },
    className
  );
  const [measured, setMeasured] = useState<{
    readonly key: string;
    readonly height: number;
  }>();
  const measuredHeight =
    measured?.key === measurementKey ? measured.height : undefined;
  const inferredHeight =
    flattenedStyle.lineHeight ??
    (resolvedFontSize !== undefined
      ? resolvedFontSize * LINE_HEIGHT_RATIO
      : measuredHeight);
  const slotHeight =
    inferredHeight === undefined ? undefined : clampSlotHeight(inferredHeight);

  const captureSlotHeight = useCallback(
    (event: LayoutChangeEvent) => {
      const height = clampSlotHeight(event.nativeEvent.layout.height);
      setMeasured((current) =>
        current?.key === measurementKey && current.height === height
          ? current
          : { key: measurementKey, height }
      );
    },
    [measurementKey]
  );

  // center reel glyphs in their cells and pin fixed glyphs to the line box
  const styles = useMemo(() => {
    const { height: _height, ...visibleStyle } = flattenedStyle;
    const reelTextStyle: TextStyle = {
      ...visibleStyle,
      ...(slotHeight !== undefined ? { lineHeight: slotHeight } : undefined),
      letterSpacing: 0,
    };
    const slotTextStyle: StyleProp<TextStyle> = [
      textStyle,
      {
        ...(slotHeight !== undefined
          ? { height: slotHeight, lineHeight: slotHeight }
          : undefined),
        letterSpacing: 0,
      },
    ];

    return { reelTextStyle, slotTextStyle };
  }, [flattenedStyle, slotHeight, textStyle]);

  return {
    ...styles,
    slotHeight,
    laneSpacing: flattenedStyle.letterSpacing ?? 0,
    captureSlotHeight,
  };
};
