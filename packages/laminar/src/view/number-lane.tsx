import React, { useMemo } from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import Animated, { type SharedValue } from "react-native-reanimated";
import { isAsciiDigit } from "../model/display-units";
import { arePropsEqualExceptDirection } from "../model/equality";
import {
  createDigitExitTransition,
  createShiftTransition,
} from "../motion/entry-exit-builders";
import type { MotionRecipe, NumericFlowDirection } from "../types";

const laneStyle = {
  position: "relative",
  alignSelf: "flex-start",
} as const;

const laneProbeStyle = {
  opacity: 0,
} as const;

const laneTokenStyle = {
  position: "absolute",
  top: 0,
  left: 0,
} as const;

type NumberLaneProps = {
  readonly unit: string;
  readonly tokenKey: number;
  readonly isLead: boolean;
  readonly hasAnimated: boolean;
  readonly direction: NumericFlowDirection;
  readonly exitDirection: SharedValue<NumericFlowDirection>;
  readonly travelDistance: number;
  readonly motionRecipe: MotionRecipe;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// measure each place value while its token animates
export const NumberLane = React.memo(
  ({
    unit,
    tokenKey,
    isLead,
    hasAnimated,
    direction,
    exitDirection,
    travelDistance,
    motionRecipe,
    textStyle,
    className,
  }: NumberLaneProps) => {
    // keep punctuation fixed while digits follow numeric direction
    const usesDigitTravel = isAsciiDigit(unit);
    const verticalOffset =
      direction > 0
        ? travelDistance
        : direction < 0
          ? -travelDistance
          : 0;

    const enterTransition = useMemo(
      () =>
        createShiftTransition({
          durationMs: motionRecipe.durationMs,
          easing: motionRecipe.easing,
          fromOpacity: 0,
          toOpacity: 1,
          fromTranslateY: usesDigitTravel ? verticalOffset : 0,
          toTranslateY: 0,
          fromScale: 0.6,
          toScale: 1,
        }),
      [
        motionRecipe.durationMs,
        motionRecipe.easing,
        usesDigitTravel,
        verticalOffset,
      ]
    );

    const exitTransition = useMemo(
      () =>
        createDigitExitTransition({
          durationMs: motionRecipe.durationMs,
          easing: motionRecipe.easing,
          travelDistance: usesDigitTravel ? travelDistance : 0,
          direction: exitDirection,
        }),
      [
        exitDirection,
        motionRecipe.durationMs,
        motionRecipe.easing,
        travelDistance,
        usesDigitTravel,
      ]
    );

    // keep prefix symbols beside the animated value
    if (isLead) {
      return <Text style={textStyle} className={className}>{unit}</Text>;
    }

    return (
      <Animated.View
        layout={hasAnimated ? motionRecipe.layoutTransition : undefined}
        entering={
          hasAnimated ? motionRecipe.enterTransition : undefined
        }
        exiting={motionRecipe.exitTransition}
        style={laneStyle}
      >
        {/* measure a hidden copy to preserve the lane width */}
        <Text style={[textStyle, laneProbeStyle]} className={className}>
          {unit}
        </Text>

        <Animated.Text
          key={`token:${tokenKey}`}
          entering={hasAnimated ? enterTransition : undefined}
          exiting={exitTransition}
          style={[textStyle, laneTokenStyle]}
          className={className}
        >
          {unit}
        </Animated.Text>
      </Animated.View>
    );
  },
  // a new direction matters only to the digit that changes with it
  (previous, next) =>
    previous.tokenKey === next.tokenKey
      ? arePropsEqualExceptDirection(previous, next)
      : false
);

NumberLane.displayName = "NumberLane";
