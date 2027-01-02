import React from "react";
import { View } from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { Laminar } from "react-native-laminar";
import { useCyclicValueStoreSnapshot } from "@/components/morph-demo/use-demo-state";
import type { NumberTickerStore } from "../core/types";

type NumberTickerReadoutProps = {
  readonly store: NumberTickerStore;
  readonly width: number;
  readonly isDark: boolean;
};

export const NumberTickerReadout = React.memo(function NumberTickerReadout({
  store,
  width,
  isDark,
}: NumberTickerReadoutProps) {
  const state = useCyclicValueStoreSnapshot(store);
  const fontSize = Math.min(63, Math.max(46, width * 0.193));

  return (
    <MaskedView
      style={{ width: "100%", height: fontSize * 1.5 }}
      maskElement={
        <View
          collapsable={false}
          style={{
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Laminar
            text={state.value.estimate}
            variant="number"
            numberMode="ticker"
            animationPreset="ticker"
            fractionScale={0.69}
            fontSize={fontSize}
            autoSize
            align="center"
            containerStyle={{ alignSelf: "center" }}
            style={{
              color: "black",
              fontFamily: "OpenRunde-Bold",
              letterSpacing: -1,
              textAlign: "center",
            }}
          />
        </View>
      }
    >
      <LinearGradient
        colors={
          isDark
            ? ["#B4D2FF", "#A6AFFA", "#998DFF"]
            : ["#3C88F7", "#608FF7", "#9695F8"]
        }
        start={{ x: 0.1, y: 0.5 }}
        end={{ x: 0.9, y: 0.5 }}
        style={{ width: "100%", height: "100%" }}
      />
    </MaskedView>
  );
});
