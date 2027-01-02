import React from "react";
import { View } from "react-native";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import type { MorphingAsset } from "@/components/morphing-chart/ui/assets/asset-config";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

type OwnedByCardProps = {
  asset: MorphingAsset;
  width: number;
};

function OwnedByCardComponent({ asset, width }: OwnedByCardProps) {
  const theme = useMorphingChartTheme();

  return (
    <View
      className="mt-[28px] h-[44px] flex-row items-center justify-center gap-[6px] rounded-[16px]"
      style={{ width, backgroundColor: theme.section }}
    >
      <ChartText
        className="font-runde-medium text-[14.5px]"
        style={{ color: theme.secondary }}
      >
        Owned by
      </ChartText>
      <View className="h-[18px] w-[18px] items-center justify-center rounded-full bg-[#A3E3E9]">
        <View className="relative h-[10px] w-[10px] rounded-[3px] bg-[#0DB3C4]">
          <View className="absolute -right-px top-[3px] h-[4px] w-[4px] rounded-full bg-[#F9B04B]" />
        </View>
      </View>
      <ChartText
        className="font-runde-semibold text-[14.5px]"
        style={{ color: theme.primary }}
      >
        valmiera.eth
      </ChartText>
    </View>
  );
}

export const OwnedByCard = React.memo(OwnedByCardComponent);
