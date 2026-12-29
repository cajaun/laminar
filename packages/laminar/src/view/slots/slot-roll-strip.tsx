import React, { useMemo } from "react";
import type { StyleProp, TextStyle } from "react-native";
import Animated, {
  type EntryExitAnimationFunction,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import type { MotionRecipe } from "../../types";
import { SlotCell, stripStyle } from "./slot-window";

const BLANK_GLYPH = "\u00a0";

const createRollExitTransition = (
  current: SharedValue<number>,
  slotHeight: number,
  driveNumber: MotionRecipe["driveNumber"]
): EntryExitAnimationFunction => {
  return () => {
    "worklet";

    return {
      initialValues: {
        transform: [{ translateY: -current.value * slotHeight }],
      },
      animations: {
        transform: [{ translateY: driveNumber(0) }],
      },
    };
  };
};

type SlotRollStripProps = {
  // move from the first row at zero to the second row at one
  readonly current: SharedValue<number>;
  readonly from?: string | number;
  readonly to: string | number;
  readonly slotHeight: number;
  readonly motionRecipe: MotionRecipe;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// roll one glyph out while the next glyph takes its place
export const SlotRollStrip = React.memo(function SlotRollStrip({
  current,
  from = BLANK_GLYPH,
  to,
  slotHeight,
  motionRecipe,
  textStyle,
  className,
}: SlotRollStripProps) {
  const animatedStyle = useAnimatedStyle(
    () => ({ transform: [{ translateY: -current.value * slotHeight }] }),
    [slotHeight]
  );
  const exitTransition = useMemo(
    () =>
      createRollExitTransition(current, slotHeight, motionRecipe.driveNumber),
    [current, motionRecipe, slotHeight]
  );

  return (
    <Animated.View
      pointerEvents="none"
      exiting={exitTransition}
      style={[stripStyle, animatedStyle]}
    >
      {[from, to].map((glyph, row) => (
        <SlotCell
          key={row}
          row={row}
          slotHeight={slotHeight}
          textStyle={textStyle}
          className={className}
        >
          {glyph}
        </SlotCell>
      ))}
    </Animated.View>
  );
});
