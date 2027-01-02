import React from "react";
import { StyleSheet } from "react-native";
import { useFittedContent } from "./hooks/use-fitted-content";
import { useInlineAutoWidth } from "./hooks/use-inline-auto-width";
import { useMorphMotion } from "./hooks/use-morph-motion";
import { useMorphTextStyle } from "./hooks/use-morph-text-style";
import { useStableShadow } from "./hooks/use-stable-shadow";
import { splitDisplayUnits } from "./model/display-units";
import { resolveRenderPlan } from "./model/render-plan";
import {
  getMeasurementGlyph,
  getTextMeasurementKey,
} from "./model/text-measurement";
import type { LaminarLeadingMap, MorphingTextProps } from "./types";
import { DirectLaminar } from "./view/direct/direct-laminar";
import { GlyphProbe, ValueProbe } from "./view/measurement-probe";
import { MorphViewport } from "./view/morph-viewport";
import { NumberRun } from "./view/number-run";
import { NumericRunSwitch } from "./view/numeric-run-switch";
import { TextRun } from "./view/text-run";

// keep the live renderer apart because it never changes layout through react
export const Laminar = React.memo(function Laminar(
  props: Readonly<MorphingTextProps>
) {
  const usesSlots =
    props.variant === "slots" ||
    (props.variant === "number" && props.numberMode === "slots");

  return usesSlots && props.slotMode === "direct" ? (
    <DirectLaminar {...props} />
  ) : (
    <StandardLaminar {...props} />
  );
});

// connect each content variant to the shared viewport and measurement flow
const StandardLaminar = React.memo(function StandardLaminar({
  text,
  variant = "text",
  fontSize,
  color,
  fractionScale = 1,
  align = "left",
  slotMode = "standard",
  locale,
  caretIndex,
  className,
  leading,
  leadingKey,
  leadingGap = 0,
  numberMode = "morph",
  animatedText,
  fromValue,
  preloadValue,
  shadow = false,
  style,
  containerStyle,
  fontStyle,
  animationDuration,
  animationPreset,
  autoSize = true,
  clipToBounds = false,
}: Readonly<MorphingTextProps>) {
  const value = String(text ?? "");
  // resolve keyed leading content before measuring the value
  const leadingMap = isLeadingMap(leading) ? leading : undefined;
  const visibleLeading: React.ReactNode = leadingMap
    ? leadingMap[value]
    : (leading as React.ReactNode);
  const visibleLeadingKey = leadingMap ? value : leadingKey;
  const { renderer, sizing } = resolveRenderPlan({
    variant,
    numberMode,
    slotMode,
    autoSize,
    hasLeading: Boolean(leading),
    isCenteredShell: StyleSheet.flatten(containerStyle)?.alignSelf === "center",
  });
  const isFitted = sizing === "fitted";
  const isNumericRun = renderer === "slots" || renderer === "ticker";
  const { motionRecipe, slotsMotionRecipe, tickerMotionRecipe } =
    useMorphMotion({
      variant,
      numberMode,
      animationPreset,
      animationDuration,
      isFitted,
    });
  const { textStyle } = useMorphTextStyle({
    fontSize,
    color,
    fontStyle,
    style,
  });
  const stableShadow = useStableShadow(shadow);

  const { flattenedStyle, styleKey } = React.useMemo(() => {
    const flattened = StyleSheet.flatten(textStyle);

    return {
      flattenedStyle: flattened,
      styleKey: getTextMeasurementKey(flattened, className),
    };
  }, [className, textStyle]);
  // let the row size itself when only leading content remains
  const isMeasured =
    sizing === "measured" && (value !== "" || !visibleLeading);
  const measurementKey = `${styleKey}:${getMeasurementGlyph(value, flattenedStyle)}`;
  const { captureLayout, captureLeadingLayout, animatedWidthStyle, shouldMeasure } =
    useInlineAutoWidth({
      enabled: isMeasured,
      driveToWidth: motionRecipe.driveNumber,
      measurementKey,
      leadingId: visibleLeading
        ? String(visibleLeadingKey ?? "default")
        : undefined,
      leadingGap,
    });
  const fitted = useFittedContent(
    value,
    flattenedStyle,
    styleKey,
    isFitted,
    slotMode === "reelStep"
  );

  const measurement = shouldMeasure ? (
    <ValueProbe
      key={measurementKey}
      units={splitDisplayUnits(value)}
      onLayout={captureLayout}
      textStyle={textStyle}
      className={className}
    />
  ) : fitted.missingGlyphs.length > 0 ? (
    <GlyphProbe
      key={styleKey}
      glyphs={fitted.missingGlyphs}
      onGlyphWidth={fitted.captureWidth}
      textStyle={textStyle}
      className={className}
    />
  ) : undefined;
  const content = {
    value,
    align,
    textStyle,
    className,
    leading: visibleLeading,
    leadingKey: visibleLeadingKey,
    leadingGap,
  };
  const onLeadingLayout = isMeasured ? captureLeadingLayout : undefined;

  return (
    <MorphViewport
      autoSize={sizing === "layout" || sizing === "measured"}
      fillWidth={isFitted}
      clipToBounds={clipToBounds}
      align={align}
      containerStyle={containerStyle}
      animatedWidthStyle={animatedWidthStyle}
      autoSizeLayoutTransition={
        sizing === "layout" ? motionRecipe.layoutTransition : undefined
      }
      layoutTransitionKey={isNumericRun ? `${variant}:${renderer}` : undefined}
      // animate sampled width and slot reels together so leading icons stay aligned
      animateLayoutOnRendererChange={
        renderer === "slots" &&
        Boolean(visibleLeading) &&
        fromValue !== undefined &&
        fromValue !== value
      }
      accessibilityLabel={value}
      measurement={measurement}
    >
      {isNumericRun ? (
        <NumericRunSwitch
          mode={renderer}
          fillWidth={isFitted}
          preloadValue={preloadValue}
          content={{ ...content, fontSize, ready: fitted.isReady }}
          slots={{
            motionRecipe: slotsMotionRecipe,
            fromValue,
            shadow: stableShadow,
            // keep the hidden preload on standard reels until slots take over
            slotMode: renderer === "slots" ? slotMode : "standard",
            locale,
            caretIndex,
            fitContentWidth: fitted.contentWidth,
          }}
          ticker={{
            motionRecipe: tickerMotionRecipe,
            animatedText,
            fractionScale: clampFractionScale(fractionScale),
          }}
        />
      ) : renderer === "number" ? (
        <NumberRun
          {...content}
          motionRecipe={motionRecipe}
          fontSize={fontSize}
          onLeadingLayout={onLeadingLayout}
        />
      ) : (
        <TextRun
          {...content}
          motionRecipe={motionRecipe}
          leadingLayoutGroup={Boolean(leading)}
          onLeadingLayout={onLeadingLayout}
        />
      )}
    </MorphViewport>
  );
});

const clampFractionScale = (scale: number) =>
  Number.isFinite(scale) ? Math.max(0.1, Math.min(1, scale)) : 1;

function isLeadingMap(
  value: MorphingTextProps["leading"]
): value is LaminarLeadingMap {
  // exclude react elements before reading an object as a leading map
  return (
    typeof value === "object" &&
    value !== null &&
    !React.isValidElement(value) &&
    !Array.isArray(value)
  );
}

export type {
  LaminarAlign,
  LaminarAnimatedText,
  LaminarLeadingMap,
  LaminarShadow,
  LaminarShadowOptions,
  LaminarProps,
  MorphAnimationPresetName,
  MorphContentVariant,
  MorphNumberMode,
  SlotMode,
  MorphingTextProps,
} from "./types";
