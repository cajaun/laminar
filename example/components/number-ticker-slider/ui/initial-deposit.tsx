import React from "react";
import { Text, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { Laminar } from "react-native-laminar";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { AnimatedSlider } from "@/components/animated-slider";
import { useCyclicValueStoreSnapshot } from "@/components/morph-demo/use-demo-state";
import { INITIAL_PROGRESS } from "../core/use-number-ticker-slider";
import type { NumberTickerStore } from "../core/types";

const DEPOSIT_FONT_SIZE = 31;
const DEPOSIT_LINE_HEIGHT = 40;

// subscribe here so dragging renders the amount and leaves the slider alone
const DepositAmount = React.memo(function DepositAmount({
  store,
  color,
}: {
  readonly store: NumberTickerStore;
  readonly color: string;
}) {
  const { value } = useCyclicValueStoreSnapshot(store);

  return (
    <View
      style={{ width: "100%", height: DEPOSIT_LINE_HEIGHT, marginTop: 6 }}
    >
      <Laminar
        text={value.deposit}
        variant="slots"
        shadow
        autoSize
        align="center"
        clipToBounds={false}
        containerStyle={{ alignSelf: "center" }}
        style={{
          color,
          fontFamily: "OpenRunde-Bold",
          fontSize: DEPOSIT_FONT_SIZE,
          lineHeight: DEPOSIT_LINE_HEIGHT,
          textAlign: "center",
        }}
      />
    </View>
  );
});

type InitialDepositProps = {
  readonly store: NumberTickerStore;
  readonly progress: SharedValue<number>;
  readonly contentWidth: number;
  readonly horizontalInset: number;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly accentColor: string;
  readonly trackColor: string;
};

export const InitialDeposit = React.memo(function InitialDeposit({
  store,
  progress,
  contentWidth,
  horizontalInset,
  primaryColor,
  secondaryColor,
  accentColor,
  trackColor,
}: InitialDepositProps) {
  const pickerSize = 32;

  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        paddingHorizontal: horizontalInset,
      }}
    >
      <Text
        style={{
          color: secondaryColor,
          fontFamily: "OpenRunde-Semibold",
          fontSize: 16,
          lineHeight: 23,
          textAlign: "center",
        }}
      >
        Initial Deposit
      </Text>
      <DepositAmount store={store} color={primaryColor} />
      <View style={{ width: "100%", marginTop: 34 }}>
        <AnimatedSlider
          progress={progress}
          initialProgress={INITIAL_PROGRESS}
          pickerSize={pickerSize}
          color={accentColor}
          trackColor={trackColor}
          style={{
            width: contentWidth,
            height: 8,
          }}
        />
      </View>
      <PressableScale
        style={{
          width: "100%",
          height: 50,
          marginTop: 46,
          borderRadius: 25,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: accentColor,
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontFamily: "OpenRunde-Bold",
            fontSize: 19,
            lineHeight: 26,
          }}
        >
          Add Money
        </Text>
      </PressableScale>
    </View>
  );
});
