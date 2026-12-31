import React from "react";
import { Text } from "react-native";
import { Laminar } from "react-native-laminar";
import { FadeOut, LinearTransition, withTiming } from "react-native-reanimated";
import { useDemoTheme } from "../../demo-theme";
import {
  LANE_HEIGHT,
  Lane,
  LaneDiagram,
  laneSlotStyle,
  laneTextStyle,
} from "./lane-diagram";

// slow the 175 ms step preset down so each lane is easy to follow
const STEP_DURATION_MS = 350;

const layoutTransition = LinearTransition.duration(STEP_DURATION_MS);

const exitTransition = FadeOut.duration(STEP_DURATION_MS);

const stepIntoLane = () => {
  "worklet";

  return {
    initialValues: { transform: [{ translateY: LANE_HEIGHT }] },
    animations: {
      transform: [
        { translateY: withTiming(0, { duration: STEP_DURATION_MS }) },
      ],
    },
  };
};

// count digits from the left because reel step values grow from the right
export function ReelStepMechanism({ current }: { readonly current: string }) {
  const theme = useDemoTheme();
  const textStyle = { ...laneTextStyle, color: theme.primary };
  let digitCount = 0;

  return (
    <LaneDiagram
      value={current}
      valueCaption="whole value"
      laneCaption="digit lanes"
      layout={layoutTransition}
    >
      {current.split("").map((unit, index) => {
        const isDigit = /\d/.test(unit);
        if (isDigit) digitCount += 1;
        const isFirstDigit = isDigit && digitCount === 1;

        return (
          <Lane
            key={isDigit ? `digit:${digitCount}` : `${unit}:${digitCount}`}
            showSeparator={index > 0}
            highlighted={isFirstDigit}
            layout={layoutTransition}
            exiting={exitTransition}
            entering={digitCount > 1 ? stepIntoLane : undefined}
          >
            {isFirstDigit ? (
              <Laminar
                text={unit}
                variant="slots"
                shadow
                autoSize={false}
                align="center"
                clipToBounds
                containerStyle={laneSlotStyle}
                style={textStyle}
              />
            ) : (
              <Text style={textStyle}>{unit}</Text>
            )}
          </Lane>
        );
      })}
    </LaneDiagram>
  );
}
