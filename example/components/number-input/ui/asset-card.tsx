import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { Laminar } from "react-native-laminar";
import { ETH_BALANCE_LABEL } from "../core";
import { EthereumGlyph } from "./ethereum-glyph";
import { SEND_COLORS } from "./theme";

const COLOR_DURATION = 200;

// morph one label and fade the pill into an outline once max is in use
const MaxButton = React.memo(function MaxButton({
  isMax,
  onPress,
}: {
  readonly isMax: boolean;
  readonly onPress: () => void;
}) {
  const progress = useDerivedValue(() =>
    withTiming(isMax ? 1 : 0, { duration: COLOR_DURATION }),
  );
  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [SEND_COLORS.chip, SEND_COLORS.surface],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [SEND_COLORS.chip, SEND_COLORS.maxBorder],
    ),
  }));
  const label = isMax ? "Using Max" : "Use Max";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isMax }}
      hitSlop={8}
      onPress={onPress}
    >
      <Animated.View
        style={[
          {
            height: 30,
            paddingHorizontal: 10,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 15,
            borderWidth: 1,
          },
          pillStyle,
        ]}
      >
        <Laminar
          text={label}
          variant="text"
          animationPreset="step"
          fontSize={14}
          clipToBounds={false}
          style={{
            color: isMax ? SEND_COLORS.maxText : SEND_COLORS.primary,
            fontFamily: "OpenRunde-Semibold",
            fontSize: 14,
            lineHeight: 20,
          }}
        />
      </Animated.View>
    </Pressable>
  );
});

export const AssetCard = React.memo(function AssetCard({
  isMax,
  onMax,
}: {
  readonly isMax: boolean;
  readonly onMax: () => void;
}) {
  return (
    <View
      style={{
        height: 66,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderCurve: "continuous",
        backgroundColor: SEND_COLORS.surface,
      }}
    >
      <View
        style={{
          width: 42,
          height: 42,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 21,
          backgroundColor: SEND_COLORS.icon,
        }}
      >
        <EthereumGlyph color={SEND_COLORS.iconGlyph} size={28} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text
          style={{
            color: SEND_COLORS.primary,
            fontFamily: "OpenRunde-Semibold",
            fontSize: 16,
            lineHeight: 20,
          }}
        >
          Ethereum
        </Text>
        <Text
          style={{
            color: SEND_COLORS.tertiary,
            fontFamily: "OpenRunde-Medium",
            fontSize: 13,
            lineHeight: 18,
          }}
        >
          {ETH_BALANCE_LABEL}
        </Text>
      </View>
      <MaxButton isMax={isMax} onPress={onMax} />
    </View>
  );
});
