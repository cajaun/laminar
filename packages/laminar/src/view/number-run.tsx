import React, { useLayoutEffect, type ReactNode } from "react";
import {
  StyleSheet,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
} from "react-native";
import Animated, { useSharedValue } from "react-native-reanimated";
import { useLeadingAnimation } from "../hooks/use-leading-animation";
import { useNumericLanes } from "../hooks/use-numeric-lanes";
import { useValueTransition } from "../hooks/use-value-transition";
import { useVisibleContent } from "../hooks/use-visible-content";
import type {
  LaminarAlign,
  MotionRecipe,
  NumericFlowDirection,
} from "../types";
import { LeadingElement } from "./leading-element";
import { NumberLane } from "./number-lane";
import { rowAlignStyles, rowStyle } from "./row-styles";

type NumberRunProps = {
  readonly value: string;
  readonly motionRecipe: MotionRecipe;
  readonly align: LaminarAlign;
  readonly fontSize?: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly onLeadingLayout?: (event: LayoutChangeEvent) => void;
  readonly ready?: boolean;
};

// arrange numeric lanes while the hook keeps their identities stable
export const NumberRun = React.memo(
  ({
    value,
    motionRecipe,
    align,
    fontSize,
    textStyle,
    className,
    leading,
    leadingKey,
    leadingGap = 0,
    onLeadingLayout,
    ready = true,
  }: Readonly<NumberRunProps>) => {
    const visible = useVisibleContent(
      { value, leading, leadingKey, leadingGap },
      ready
    );
    const {
      elementEnterTransition,
      elementExitTransition,
      isLeadingChange,
      isLeadingSwap,
    } = useLeadingAnimation({
      leading: visible.leading,
      leadingKey: visible.leadingKey,
      leadingGap: visible.leadingGap,
      motionRecipe,
    });
    // let the hook own lane identity and this component place each lane
    const { units, laneKeys, direction, leadLength } =
      useNumericLanes(visible.value);
    const { hasAnimated } = useValueTransition(visible.value, isLeadingChange);
    const exitDirection = useSharedValue<NumericFlowDirection>(0);

    useLayoutEffect(() => {
      exitDirection.value = direction;
    }, [direction, exitDirection]);

    // scale digit travel with the font while preserving a minimum distance
    const resolvedFontSize =
      StyleSheet.flatten(textStyle)?.fontSize ?? fontSize ?? 0;
    const travelDistance = Math.max(8, Math.round(resolvedFontSize * 0.4));

    return (
      <View style={[rowStyle, rowAlignStyles[align]]}>
        <LeadingElement
          leading={visible.leading}
          leadingKey={visible.leadingKey}
          leadingGap={visible.leadingGap}
          enterTransition={
            hasAnimated ? motionRecipe.enterTransition : undefined
          }
          elementEnterTransition={
            isLeadingSwap ? elementEnterTransition : undefined
          }
          exitTransition={motionRecipe.exitTransition}
          elementExitTransition={elementExitTransition}
          onLayout={onLeadingLayout}
        />
        <Animated.View
          layout={isLeadingChange ? motionRecipe.layoutTransition : undefined}
          style={rowStyle}
        >
          {units.map((unit, index) => {
            const inLead = index < leadLength;
            const laneKey = inLead
              ? `lead:${index}`
              : `lane:${units.length - 1 - index}`;

            return (
              <NumberLane
                key={laneKey}
                unit={unit}
                tokenKey={laneKeys[index]}
                isLead={inLead}
                hasAnimated={hasAnimated}
                direction={direction}
                exitDirection={exitDirection}
                travelDistance={travelDistance}
                motionRecipe={motionRecipe}
                textStyle={textStyle}
                className={className}
              />
            );
          })}
        </Animated.View>
      </View>
    );
  }
);

NumberRun.displayName = "NumberRun";
