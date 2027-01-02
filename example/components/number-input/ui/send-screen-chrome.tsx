import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { SEND_COLORS } from "./theme";

const ENABLED_DURATION = 200;

export const SendHeader = React.memo(function SendHeader({
  onClose,
}: {
  readonly onClose: () => void;
}) {
  return (
    <View
      style={{
        height: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text
        style={{
          color: SEND_COLORS.primary,
          fontFamily: "OpenRunde-Bold",
          fontSize: 23,
          lineHeight: 30,
        }}
      >
        Send
      </Text>
      <PressableScale
        onPress={onClose}
        style={{
          width: 40,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <SymbolView
          name="xmark"
          tintColor={SEND_COLORS.primary}
          weight="bold"
          size={18}
        />
      </PressableScale>
    </View>
  );
});

export const RecipientField = React.memo(function RecipientField() {
  return (
    <View
      style={{
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderCurve: "continuous",
        backgroundColor: SEND_COLORS.surface,
      }}
    >
      <Text
        style={{
          color: SEND_COLORS.secondary,
          fontFamily: "OpenRunde-Medium",
          fontSize: 15.5,
          lineHeight: 20,
        }}
      >
        To
      </Text>
      <View
        style={{
          height: 32,
          justifyContent: "center",
          paddingHorizontal: 11,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundColor: SEND_COLORS.chip,
        }}
      >
        <Text
          style={{
            color: SEND_COLORS.primary,
            fontFamily: "OpenRunde-Semibold",
            fontSize: 16,
            lineHeight: 20,
          }}
        >
          John Smith
        </Text>
      </View>
    </View>
  );
});

// dim the button until the amount can be sent
export const ContinueButton = React.memo(function ContinueButton({
  enabled,
}: {
  readonly enabled: boolean;
}) {
  const progress = useDerivedValue(() =>
    withTiming(enabled ? 1 : 0, { duration: ENABLED_DURATION }),
  );
  const colorStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [SEND_COLORS.buttonDisabled, SEND_COLORS.button],
    ),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
    >
      <Animated.View
        style={[
          {
            height: 46,
            marginHorizontal: 8,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 23,
          },
          colorStyle,
        ]}
      >
        <Text
          style={{
            color: SEND_COLORS.buttonLabel,
            fontFamily: "OpenRunde-Semibold",
            fontSize: 18,
            lineHeight: 24,
          }}
        >
          Continue
        </Text>
      </Animated.View>
    </Pressable>
  );
});
