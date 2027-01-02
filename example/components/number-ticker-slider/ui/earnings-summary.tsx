import React from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { ESTIMATE_YEARS } from "@/components/morph-demo/demo-data";
import type { NumberTickerStore } from "../core/types";
import { NumberTickerReadout } from "./number-ticker-readout";

type EarningsSummaryProps = {
  readonly store: NumberTickerStore;
  readonly width: number;
  readonly isDark: boolean;
  readonly secondaryColor: string;
};

export const EarningsSummary = React.memo(function EarningsSummary({
  store,
  width,
  isDark,
  secondaryColor,
}: EarningsSummaryProps) {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <Text
          style={{
            color: secondaryColor,
            fontFamily: "OpenRunde-Semibold",
            fontSize: 17,
            lineHeight: 24,
          }}
        >
          Start Earning <Text style={{ fontFamily: "OpenRunde-Bold" }}>6.00%</Text>
        </Text>
        <SymbolView
          name="info.circle"
          tintColor={secondaryColor}
          weight="semibold"
          size={16}
        />
      </View>

      <View style={{ width: "100%", marginTop: 2 }}>
        <NumberTickerReadout store={store} width={width} isDark={isDark} />
      </View>

      <Text
        style={{
          marginTop: 2,
          color: secondaryColor,
          fontFamily: "OpenRunde-Semibold",
          fontSize: 17,
          lineHeight: 24,
          textAlign: "center",
        }}
      >
        {`Estimated Value in ${ESTIMATE_YEARS} Years`}
      </Text>
    </View>
  );
});
