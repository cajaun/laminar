import React, { type ReactNode } from "react";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import type { LaminarShadow, MotionRecipe } from "../../types";
import { getLaneSpacingStyle } from "../row-styles";

// describe the settings that every lane in one row shares
export type SlotLaneProps = {
  readonly isLast: boolean;
  readonly laneSpacing: number;
  readonly layoutChanged: boolean;
  readonly structureChanged: boolean;
  readonly motionRecipe: MotionRecipe;
  readonly slotHeight?: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly reelTextStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly shadow?: LaminarShadow;
};

type SlotLaneFrameProps = Pick<
  SlotLaneProps,
  | "isLast"
  | "laneSpacing"
  | "layoutChanged"
  | "structureChanged"
  | "motionRecipe"
> & {
  readonly style?: ViewStyle;
  readonly children: ReactNode;
};

// move and fade a lane when the row changes shape
export const SlotLaneFrame = ({
  isLast,
  laneSpacing,
  layoutChanged,
  structureChanged,
  motionRecipe,
  style,
  children,
}: SlotLaneFrameProps) => (
  <Animated.View
    collapsable={false}
    layout={layoutChanged ? motionRecipe.layoutTransition : undefined}
    entering={structureChanged ? motionRecipe.enterTransition : undefined}
    exiting={motionRecipe.exitTransition}
    style={[style, getLaneSpacingStyle(isLast, laneSpacing)]}
  >
    {children}
  </Animated.View>
);
