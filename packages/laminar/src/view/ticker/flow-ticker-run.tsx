import React, { useMemo, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { useLeadingAnimation } from "../../hooks/use-leading-animation";
import { useValueTransition } from "../../hooks/use-value-transition";
import {
  findFractionStartIndex,
  findNumericLeadLength,
  getStructureSignature,
  isAsciiDigit,
  splitDisplayUnits,
} from "../../model/display-units";
import type { LaminarAlign, MotionRecipe } from "../../types";
import { getFractionalTextStyle } from "../fractional-text-style";
import { LeadingElement } from "../leading-element";
import { getLaneSpacingStyle, rowAlignStyles, rowStyle } from "../row-styles";

type TickerLaneProps = {
  readonly unit: string;
  readonly isLast: boolean;
  readonly laneSpacing: number;
  readonly animateLayout: boolean;
  readonly structureChanged: boolean;
  readonly motionRecipe: MotionRecipe;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// skip react reconciliation for unchanged glyph lanes
const TickerLane = React.memo(function TickerLane({
  unit,
  isLast,
  laneSpacing,
  animateLayout,
  structureChanged,
  motionRecipe,
  textStyle,
  className,
}: TickerLaneProps) {
  const laneStyle = useMemo(
    () => ({
      alignItems: "baseline" as const,
      flexDirection: "row" as const,
      overflow: "visible" as const,
      ...getLaneSpacingStyle(isLast, laneSpacing),
    }),
    [isLast, laneSpacing],
  );
  const glyphTextStyle = useMemo(
    () => [textStyle, { includeFontPadding: false, letterSpacing: 0 }],
    [textStyle],
  );

  return (
    <Animated.View
      collapsable={false}
      layout={animateLayout ? motionRecipe.layoutTransition : undefined}
      entering={
        structureChanged ? motionRecipe.enterTransition : undefined
      }
      exiting={motionRecipe.exitTransition}
      style={laneStyle}
    >
      <Text style={glyphTextStyle} className={className}>
        {unit}
      </Text>
    </Animated.View>
  );
});

type FlowTickerRunProps = {
  readonly value: string;
  readonly motionRecipe: MotionRecipe;
  readonly align: LaminarAlign;
  readonly fontSize?: number;
  readonly fractionScale: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap: number;
};

// reflow ticker lanes and fade lanes when the formatted value changes structure
export const FlowTickerRun = React.memo(function FlowTickerRun({
  value,
  motionRecipe,
  align,
  fontSize,
  fractionScale,
  textStyle,
  className,
  leading,
  leadingKey,
  leadingGap,
}: FlowTickerRunProps) {
  const {
    elementEnterTransition,
    elementExitTransition,
    isLeadingChange,
    isLeadingSwap,
  } = useLeadingAnimation({ leading, leadingKey, leadingGap, motionRecipe });
  // use formatted units without lane ids or direction
  const units = useMemo(() => splitDisplayUnits(value), [value]);
  const fractionStartIndex = findFractionStartIndex(units);
  const hasFraction = fractionStartIndex < units.length;
  const fractionalTextStyle = useMemo(
    () => getFractionalTextStyle(textStyle, fontSize, fractionScale),
    [fractionScale, fontSize, textStyle],
  );
  const leadLength = findNumericLeadLength(units);
  const flattenedTextStyle = StyleSheet.flatten(textStyle);
  const lineHeight = flattenedTextStyle?.lineHeight;
  const laneSpacing = flattenedTextStyle?.letterSpacing ?? 0;
  const { hasAnimated, structureChanged } = useValueTransition(
    value,
    isLeadingChange,
    getStructureSignature(units),
  );
  const integerBodyLength = Math.max(
    (hasFraction ? fractionStartIndex : units.length) - leadLength,
    0,
  );
  const rowHeightStyle = useMemo(() => ({ height: lineHeight }), [lineHeight]);
  const outerRowStyle = useMemo(
    () => [rowStyle, rowAlignStyles[align], rowHeightStyle],
    [align, rowHeightStyle],
  );
  const tickerRowStyle = useMemo(
    () => [rowStyle, { alignItems: "baseline" as const }, rowHeightStyle],
    [rowHeightStyle],
  );

  return (
    <View style={outerRowStyle}>
      <LeadingElement
        leading={leading}
        leadingKey={leadingKey}
        leadingGap={leadingGap}
        enterTransition={
          hasAnimated ? motionRecipe.enterTransition : undefined
        }
        elementEnterTransition={
          isLeadingSwap ? elementEnterTransition : undefined
        }
        exitTransition={motionRecipe.exitTransition}
        elementExitTransition={elementExitTransition}
      />
      <Animated.View
        layout={isLeadingChange ? motionRecipe.layoutTransition : undefined}
        style={tickerRowStyle}
      >
        {units.map((unit, index) => {
          const inLead = index < leadLength;
          const bodyIndex = index - leadLength;
          const inFraction = hasFraction && index >= fractionStartIndex;
          const isDigit = !inLead && isAsciiDigit(unit);
          const laneKey = inLead
            ? `flow:lead:${index}`
            : inFraction
              ? `flow:fraction:${index - fractionStartIndex}`
              : `flow:integer:${integerBodyLength - 1 - bodyIndex}`;
          const unitKey = isDigit ? laneKey : `${laneKey}:${unit}`;

          return (
            <TickerLane
              // keep lanes mounted so width changes move the digits after them
              key={unitKey}
              unit={unit}
              isLast={index === units.length - 1}
              laneSpacing={laneSpacing}
              animateLayout={hasAnimated}
              structureChanged={structureChanged}
              motionRecipe={motionRecipe}
              textStyle={
                index >= fractionStartIndex ? fractionalTextStyle : textStyle
              }
              className={className}
            />
          );
        })}
      </Animated.View>
    </View>
  );
});
