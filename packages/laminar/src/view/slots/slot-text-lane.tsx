import React from "react";
import Animated from "react-native-reanimated";
import { getLaneSpacingStyle } from "../row-styles";
import type { SlotLaneProps } from "./slot-lane";

type SlotTextLaneProps = Pick<
  SlotLaneProps,
  | "isLast"
  | "laneSpacing"
  | "layoutChanged"
  | "motionRecipe"
  | "slotHeight"
  | "reelTextStyle"
  | "className"
> & {
  readonly unit: string;
  readonly isLead: boolean;
};

// keep punctuation and leading symbols outside digit updates
export const SlotTextLane = React.memo(function SlotTextLane({
  unit,
  isLead,
  isLast,
  laneSpacing,
  layoutChanged,
  motionRecipe,
  slotHeight,
  reelTextStyle,
  className,
}: SlotTextLaneProps) {
  return (
    <Animated.View
      layout={layoutChanged ? motionRecipe.layoutTransition : undefined}
      exiting={!isLead ? motionRecipe.exitTransition : undefined}
      style={{
        ...(slotHeight !== undefined ? { height: slotHeight } : undefined),
        alignItems: "center",
        justifyContent: "center",
        ...getLaneSpacingStyle(isLast, laneSpacing),
      }}
    >
      <Animated.Text style={reelTextStyle} className={className}>
        {unit}
      </Animated.Text>
    </Animated.View>
  );
});
