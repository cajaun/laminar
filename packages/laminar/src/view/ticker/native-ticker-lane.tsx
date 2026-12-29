import React from "react";
import { TextInput, type StyleProp, type TextStyle } from "react-native";
import {
  createAnimatedComponent,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import { getTickerGlyphMetricKey } from "../../model/ticker-frames";
import type { LaminarAnimatedText } from "../../types";

const AnimatedTextInput = createAnimatedComponent(TextInput);

type NativeTickerLaneProps = {
  readonly animatedText: LaminarAnimatedText;
  readonly laneValues: readonly (string | null)[];
  readonly glyphWidths: Readonly<Record<string, number>>;
  readonly glyphMetricsReady: boolean;
  readonly unit: string;
  readonly isLast: boolean;
  readonly laneSpacing: number;
  readonly isFractional: boolean;
  readonly fractionalTextStyle?: StyleProp<TextStyle>;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// keep native text in the row so yoga aligns its baseline with other glyphs
export const NativeTickerLane = React.memo(function NativeTickerLane({
  animatedText,
  laneValues,
  glyphWidths,
  glyphMetricsReady,
  unit,
  isLast,
  laneSpacing,
  isFractional,
  fractionalTextStyle,
  className,
  textStyle,
}: NativeTickerLaneProps) {
  const glyphTextStyle = isFractional ? fractionalTextStyle : textStyle;
  const animatedProps = useAnimatedProps<{ text: string }>(
    () => {
      "worklet";

      const frameIndex = Math.max(
        0,
        Math.min(laneValues.length - 1, Math.round(animatedText.index.value)),
      );
      const laneValue = laneValues[frameIndex] ?? null;

      return { text: laneValue ?? " " };
    },
    [animatedText.index, laneValues],
  );
  const animatedLaneStyle = useAnimatedStyle(
    () => {
      "worklet";

      // use one shared index for glyph and width updates during scrubbing
      const frameIndex = Math.max(
        0,
        Math.min(laneValues.length - 1, Math.round(animatedText.index.value)),
      );
      const laneValue = laneValues[frameIndex] ?? null;
      const hasUnit = laneValue !== null;
      let laneWidth = 0;
      if (laneValue !== null && glyphMetricsReady) {
        laneWidth =
          glyphWidths[getTickerGlyphMetricKey(laneValue, isFractional)] ?? 0;
      }

      return {
        ...(!hasUnit || glyphMetricsReady ? { width: laneWidth } : {}),
        marginRight: hasUnit && !isLast ? laneSpacing : 0,
      };
    },
    [
      animatedText.index,
      laneValues,
      glyphWidths,
      glyphMetricsReady,
      isFractional,
      isLast,
      laneSpacing,
    ],
  );
  return (
    <AnimatedTextInput
      accessibilityElementsHidden
      caretHidden
      defaultValue={unit}
      editable={false}
      multiline={false}
      pointerEvents="none"
      className={className}
      style={[
        glyphTextStyle,
        {
          margin: 0,
          padding: 0,
          includeFontPadding: false,
          letterSpacing: 0,
          textAlign: "center" as const,
          textAlignVertical: "center" as const,
          borderWidth: 0,
        },
        animatedLaneStyle,
      ]}
      animatedProps={
        animatedProps as unknown as React.ComponentProps<
          typeof AnimatedTextInput
        >["animatedProps"]
      }
    />
  );
});
