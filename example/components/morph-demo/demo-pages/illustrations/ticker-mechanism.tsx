import React from "react";
import { Text } from "react-native";
import { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { useDemoTheme } from "../../demo-theme";
import { Lane, LaneDiagram, laneTextStyle } from "./lane-diagram";

// match the ticker preset
const TICKER_DURATION_MS = 300;

const layoutTransition = LinearTransition.duration(TICKER_DURATION_MS);
const enterTransition = FadeIn.duration(TICKER_DURATION_MS);
const exitTransition = FadeOut.duration(TICKER_DURATION_MS);

const PREFIX = "$";

// number each lane outward from the decimal point because that is its identity
export function TickerMechanism({ current }: { readonly current: string }) {
  const theme = useDemoTheme();
  const decimalIndex = current.indexOf(".");

  return (
    <LaneDiagram
      value={current}
      valueCaption="whole value"
      laneCaption="lanes from the decimal point"
      layout={layoutTransition}
    >
      {current.split("").map((unit, index) => {
        const isPrefix = unit === PREFIX;
        const offset = index - decimalIndex;
        const isDecimal = offset === 0;

        return (
          <Lane
            key={isPrefix ? "prefix" : `lane:${offset}`}
            showSeparator={index > 0}
            highlighted={isDecimal}
            layout={layoutTransition}
            entering={enterTransition}
            exiting={exitTransition}
          >
            <Text style={[laneTextStyle, { color: theme.primary }]}>
              {unit}
            </Text>
            <Text
              style={{
                height: 12,
                color: isDecimal ? theme.accent : theme.secondary,
                fontFamily: "Sf-semibold",
                fontSize: 10,
                lineHeight: 12,
              }}
            >
              {isPrefix ? "" : Math.abs(offset)}
            </Text>
          </Lane>
        );
      })}
    </LaneDiagram>
  );
}
