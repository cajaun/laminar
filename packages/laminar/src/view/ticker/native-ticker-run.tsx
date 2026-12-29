import React, { useMemo, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { useGlyphMetrics } from "../../hooks/use-glyph-metrics";
import { normalizeDisplayUnit } from "../../model/display-units";
import { getTextMeasurementKey } from "../../model/text-measurement";
import { createTickerLayout, getTickerFrame } from "../../model/ticker-frames";
import type { LaminarAlign, LaminarAnimatedText } from "../../types";
import { getFractionalTextStyle } from "../fractional-text-style";
import { LeadingElement } from "../leading-element";
import { rowAlignStyles, rowStyle } from "../row-styles";
import { NativeTickerLane } from "./native-ticker-lane";

const nativeMeasureRowStyle = {
  position: "absolute",
  left: 0,
  top: 0,
  flexDirection: "row",
  opacity: 0,
} as const;

const nativeMeasureTextStyle = {
  alignSelf: "flex-start",
  margin: 0,
  padding: 0,
  includeFontPadding: false,
  letterSpacing: 0,
} as const;

type NativeTickerRunProps = {
  readonly value: string;
  readonly animatedText: LaminarAnimatedText;
  readonly align: LaminarAlign;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly fontSize?: number;
  readonly fractionScale: number;
  readonly textStyle?: StyleProp<TextStyle>;
};

// align native ticker lanes with slot lanes
export const NativeTickerRun = React.memo(function NativeTickerRun({
  value,
  animatedText,
  align,
  className,
  leading,
  leadingKey,
  leadingGap = 0,
  fontSize,
  fractionScale,
  textStyle,
}: NativeTickerRunProps) {
  const fractionalTextStyle = useMemo(
    () => getFractionalTextStyle(textStyle, fontSize, fractionScale),
    [fractionScale, fontSize, textStyle],
  );
  const flattenedTextStyle = StyleSheet.flatten(textStyle);
  const lineHeight = flattenedTextStyle?.lineHeight;
  const laneSpacing = flattenedTextStyle?.letterSpacing ?? 0;
  const { values } = animatedText;
  const { lanes, glyphs } = useMemo(() => {
    // reserve room for the longest value before the index reaches it
    const fallbackFrame = getTickerFrame(
      values.reduce(
        (longest, candidate) =>
          candidate.length > longest.length ? candidate : longest,
        value,
      ),
    );

    return createTickerLayout(
      values.length > 0 ? values.map(getTickerFrame) : [fallbackFrame],
      fallbackFrame,
      fractionScale < 1,
    );
  }, [fractionScale, value, values]);
  const glyphKeys = useMemo(() => glyphs.map((glyph) => glyph.key), [glyphs]);
  const styleKey = `${getTextMeasurementKey(flattenedTextStyle, className)}:${fractionScale}`;
  const { widths, isReady, captureWidth } = useGlyphMetrics(
    glyphKeys,
    styleKey,
  );

  return (
    <View
      style={[
        rowStyle,
        rowAlignStyles[align],
        {
          position: "relative",
          ...(lineHeight !== undefined ? { height: lineHeight } : undefined),
        },
      ]}
    >
      {leading ? (
        <View style={{ alignSelf: "center" }}>
          <LeadingElement
            leading={leading}
            leadingKey={leadingKey}
            leadingGap={leadingGap}
          />
        </View>
      ) : null}
      {lanes.map((lane, index) => (
        <NativeTickerLane
          key={lane.key}
          animatedText={animatedText}
          laneValues={lane.values}
          glyphWidths={widths}
          glyphMetricsReady={isReady}
          unit={lane.fallbackUnit}
          isLast={index === lanes.length - 1}
          laneSpacing={laneSpacing}
          isFractional={lane.isFractional}
          fractionalTextStyle={fractionalTextStyle}
          textStyle={textStyle}
          className={className}
        />
      ))}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={nativeMeasureRowStyle}
      >
        {glyphs.map((glyph) => (
          <Text
            key={`${styleKey}:${glyph.key}`}
            onLayout={(event) =>
              captureWidth(glyph.key, event.nativeEvent.layout.width)
            }
            style={[
              glyph.isFractional ? fractionalTextStyle : textStyle,
              nativeMeasureTextStyle,
            ]}
            className={className}
          >
            {normalizeDisplayUnit(glyph.unit)}
          </Text>
        ))}
      </View>
    </View>
  );
});
