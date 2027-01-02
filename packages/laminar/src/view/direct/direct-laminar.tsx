import React, { useEffect, useMemo, useRef } from "react";
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextStyle,
} from "react-native";
import { useCommitted } from "../../hooks/use-committed";
import { useGlyphMetrics } from "../../hooks/use-glyph-metrics";
import { useMorphMotion } from "../../hooks/use-morph-motion";
import { useMorphTextStyle } from "../../hooks/use-morph-text-style";
import { useStableShadow } from "../../hooks/use-stable-shadow";
import {
  ABSENT,
  mergeDirectLanes,
  readDirectValue,
  type DirectLane,
} from "../../model/direct-lanes";
import { normalizeDisplayUnit } from "../../model/display-units";
import { getTextMeasurementKey } from "../../model/text-measurement";
import type { MorphingTextProps } from "../../types";
import { GlyphProbe } from "../measurement-probe";
import { rowAlignStyles } from "../row-styles";
import { resolveShadowOptions } from "../slot-shadow";
import { DirectDigitLane, DirectSymbolLane } from "./direct-lane";

const DEFAULT_FONT_SIZE = 14;
const LINE_HEIGHT_RATIO = 1.18;
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
// open a lane in the first part of a roll so the digit inside falls straight
const WIDTH_DURATION_RATIO = 0.4;
const NO_LANES: readonly DirectLane[] = [];
const NO_WIDTH: readonly number[] = [0];

const containerRowStyle = {
  flexDirection: "row",
  alignItems: "center",
} as const;

const laneRowStyle = { flexDirection: "row" } as const;

const probeStyle = {
  position: "absolute",
  left: 0,
  top: 0,
  opacity: 0,
} as const;

// draw every frame of a live value with one renderer so nothing shifts when
// the value switches between rolling and following an index
export const DirectLaminar = React.memo(function DirectLaminar({
  text,
  align = "left",
  allowFontScaling = true,
  animatedText,
  animationDuration,
  animationPreset,
  className,
  color,
  containerStyle,
  fontSize,
  fontStyle,
  leading,
  leadingGap = 0,
  shadow = false,
  style,
}: Readonly<MorphingTextProps>) {
  const value = String(text ?? "");
  const { fontScale } = useWindowDimensions();
  const { slotsMotionRecipe } = useMorphMotion({
    variant: "slots",
    animationPreset,
    animationDuration,
  });
  const { slotsMotionRecipe: widthMotionRecipe } = useMorphMotion({
    variant: "slots",
    animationPreset,
    animationDuration: Math.round(
      slotsMotionRecipe.durationMs * WIDTH_DURATION_RATIO
    ),
  });
  const { textStyle } = useMorphTextStyle({ fontSize, color, fontStyle, style });
  const shadowOptions = resolveShadowOptions(useStableShadow(shadow));
  const scale = allowFontScaling ? fontScale : 1;
  const { glyphStyle, laneSpacing, slotHeight, styleKey } = useMemo(() => {
    const flattened: TextStyle = StyleSheet.flatten(textStyle) ?? {};
    const lineHeight = Math.ceil(
      flattened.lineHeight ??
        (flattened.fontSize ?? DEFAULT_FONT_SIZE) * LINE_HEIGHT_RATIO
    );
    // share one line box between digits and symbols so baselines agree
    const nextStyle: TextStyle = { ...flattened, lineHeight, letterSpacing: 0 };

    return {
      glyphStyle: nextStyle,
      laneSpacing: (flattened.letterSpacing ?? 0) * scale,
      slotHeight: lineHeight * scale,
      styleKey: `${getTextMeasurementKey(nextStyle, className)}:${scale}`,
    };
  }, [className, scale, textStyle]);

  const sample = useMemo(() => readDirectValue(value), [value]);
  const animatedValues = animatedText?.values;
  const animatedSamples = useMemo(
    () => animatedValues?.map(readDirectValue),
    [animatedValues]
  );
  const lanes = useCommitted<readonly DirectLane[]>((committed) =>
    mergeDirectLanes(
      committed ?? NO_LANES,
      animatedSamples ? [sample, ...animatedSamples] : [sample]
    )
  );
  const framesByLane = useMemo(
    () =>
      animatedSamples
        ? new Map(
            lanes.map(({ key }) => [
              key,
              animatedSamples.map(({ frame }) => frame.get(key) ?? ABSENT),
            ])
          )
        : undefined,
    [animatedSamples, lanes]
  );
  const glyphs = useMemo(
    () =>
      Array.from(
        new Set([
          ...DIGITS,
          ...lanes.flatMap(({ symbol }) =>
            symbol === undefined ? [] : [normalizeDisplayUnit(symbol)]
          ),
        ])
      ),
    [lanes]
  );
  const { widths, isReady, captureWidth } = useGlyphMetrics(glyphs, styleKey);
  const digitWidths = useMemo(
    () => DIGITS.map((digit) => widths[digit] ?? 0),
    [widths]
  );
  const symbolWidths = useMemo(
    () =>
      new Map(Object.entries(widths).map(([glyph, width]) => [glyph, [width]])),
    [widths]
  );
  // keep drawing known lanes while a new symbol is measured
  const hasWidths = widths["0"] !== undefined;
  const knownLanesRef = useRef<ReadonlySet<string> | undefined>(undefined);
  useEffect(() => {
    knownLanesRef.current = hasWidths
      ? new Set(lanes.map(({ key }) => key))
      : undefined;
  }, [hasWidths, lanes]);

  return (
    <View
      accessible
      accessibilityLabel={value}
      accessibilityRole="text"
      style={[containerRowStyle, rowAlignStyles[align], containerStyle]}
    >
      {isReady ? null : (
        <View pointerEvents="none" style={probeStyle}>
          <GlyphProbe
            key={styleKey}
            allowFontScaling={allowFontScaling}
            glyphs={glyphs}
            onGlyphWidth={captureWidth}
            textStyle={glyphStyle}
            className={className}
          />
        </View>
      )}
      {leading ? (
        <View style={{ marginRight: leadingGap }}>
          {leading as React.ReactNode}
        </View>
      ) : null}
      {hasWidths ? (
        <View style={laneRowStyle}>
          {lanes.map(({ key, symbol }) => {
            const shared = {
              digit: sample.frame.get(key) ?? ABSENT,
              animateIn:
                knownLanesRef.current !== undefined &&
                !knownLanesRef.current.has(key),
              frames: framesByLane?.get(key),
              index: animatedText?.index,
              drive: slotsMotionRecipe.driveNumber,
              driveWidth: widthMotionRecipe.driveNumber,
              allowFontScaling,
              className,
              textStyle: glyphStyle,
              laneSpacing,
              slotHeight,
            };

            return symbol === undefined ? (
              <DirectDigitLane
                key={key}
                {...shared}
                glyphWidths={digitWidths}
                shadow={shadowOptions}
              />
            ) : (
              <DirectSymbolLane
                key={key}
                {...shared}
                symbol={normalizeDisplayUnit(symbol)}
                glyphWidths={
                  symbolWidths.get(normalizeDisplayUnit(symbol)) ?? NO_WIDTH
                }
              />
            );
          })}
        </View>
      ) : (
        <Text
          allowFontScaling={allowFontScaling}
          className={className}
          style={glyphStyle}
        >
          {value}
        </Text>
      )}
    </View>
  );
});
