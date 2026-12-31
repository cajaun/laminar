import React from "react";
import { Text, View, type TextStyle } from "react-native";
import Animated, {
  type BaseAnimationBuilder,
  type EntryExitAnimationFunction,
} from "react-native-reanimated";
import { MechanismFrame, teachingBlue } from "../shared";
import { useDemoTheme } from "../../demo-theme";

const LANE_WIDTH = 25;
export const LANE_HEIGHT = 44;
const LANE_TEXT_HEIGHT = 30;
const LANE_FONT_SIZE = 25;

export const laneTextStyle: TextStyle = {
  width: LANE_WIDTH,
  fontFamily: "Sf-semibold",
  fontSize: LANE_FONT_SIZE,
  lineHeight: LANE_TEXT_HEIGHT,
  fontVariant: ["tabular-nums"],
  textAlign: "center",
};

export const laneSlotStyle = {
  width: LANE_WIDTH,
  height: LANE_TEXT_HEIGHT,
  alignSelf: "center",
} as const;

const captionStyle = {
  marginBottom: 8,
  fontFamily: "Sf-semibold",
  fontSize: 12,
  letterSpacing: 0.5,
  textAlign: "center",
  textTransform: "uppercase",
} as const;

type LaneProps = {
  readonly showSeparator: boolean;
  readonly highlighted?: boolean;
  readonly layout?: BaseAnimationBuilder;
  readonly entering?: BaseAnimationBuilder | EntryExitAnimationFunction;
  readonly exiting?: BaseAnimationBuilder;
  readonly children: React.ReactNode;
};

// clip each unit to one lane so its own motion stays easy to follow
export const Lane = React.memo(function Lane({
  showSeparator,
  highlighted = false,
  layout,
  entering,
  exiting,
  children,
}: LaneProps) {
  const theme = useDemoTheme();

  return (
    <Animated.View
      layout={layout}
      exiting={exiting}
      style={{
        width: LANE_WIDTH,
        height: LANE_HEIGHT,
        overflow: "hidden",
        borderRadius: highlighted ? 6 : 0,
        backgroundColor: highlighted ? theme.slotHighlight : undefined,
      }}
    >
      {showSeparator ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 1,
            justifyContent: "space-between",
          }}
        >
          {[0, 1, 2, 3, 4].map((segment) => (
            <View
              key={segment}
              style={{ width: 1, height: 5, backgroundColor: theme.border }}
            />
          ))}
        </View>
      ) : null}
      <Animated.View
        entering={entering}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
});

type LaneDiagramProps = {
  readonly value: string;
  readonly valueCaption: string;
  readonly laneCaption: string;
  readonly layout: BaseAnimationBuilder;
  readonly children: React.ReactNode;
};

// place the whole value above the lanes that Laminar builds from it
export function LaneDiagram({
  value,
  valueCaption,
  laneCaption,
  layout,
  children,
}: LaneDiagramProps) {
  const theme = useDemoTheme();

  return (
    <MechanismFrame>
      <Text style={[captionStyle, { color: theme.secondary }]}>
        {valueCaption}
      </Text>
      <View
        style={{
          minWidth: 120,
          height: 58,
          paddingHorizontal: 14,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: theme.border,
          borderRadius: 14,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: theme.secondary,
            fontFamily: "Sf-semibold",
            fontSize: LANE_FONT_SIZE,
            fontVariant: ["tabular-nums"],
          }}
        >
          {value}
        </Text>
      </View>
      <Text style={[captionStyle, { marginTop: 18, color: theme.accent }]}>
        {laneCaption}
      </Text>
      <Animated.View
        layout={layout}
        style={{
          flexDirection: "row",
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: teachingBlue,
          borderRadius: 14,
          paddingHorizontal: 8,
          paddingVertical: 6,
          backgroundColor: theme.teachingSurface,
        }}
      >
        {children}
      </Animated.View>
    </MechanismFrame>
  );
}
