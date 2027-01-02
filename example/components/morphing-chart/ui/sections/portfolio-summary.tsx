import React from "react";
import { View } from "react-native";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import { LinearGradient } from "expo-linear-gradient";
import type { MorphingAsset } from "@/components/morphing-chart/ui/assets/asset-config";
import { MORPHING_ASSET_CONFIG } from "@/components/morphing-chart/ui/assets/asset-config";
import { EthereumIcon } from "@/components/morphing-chart/ui/assets/ethereum-icon";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";
import { SFIcon } from "@/components/morphing-chart/ui/primitives/sf-icon";

type PortfolioSummaryProps = {
  asset: MorphingAsset;
  width: number;
};

// show the networks that hold the balance as overlapping badges
function NetworkBadges({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View className="flex-row items-center">
      <EthereumIcon size={13} />
      <LinearGradient
        colors={["#4A9DF0", "#1F4E8C"]}
        style={{
          width: 15,
          height: 15,
          marginLeft: -3.5,
          borderRadius: 7.5,
          borderWidth: 1,
          borderColor: backgroundColor,
        }}
      />
    </View>
  );
}

function PortfolioSummaryComponent({ asset, width }: PortfolioSummaryProps) {
  const assetConfig = MORPHING_ASSET_CONFIG[asset];
  const theme = useMorphingChartTheme();

  return (
    <View style={{ width }}>
      <View className="mt-[28px] h-[48px] flex-row items-center">
        <View className="flex-1 items-center gap-[4px] pr-[25px]">
          <View className="flex-row items-center gap-[6px]">
            <ChartText
              className="font-runde-medium text-[15px] leading-[20px]"
              style={{ color: theme.secondary }}
            >
              Balance
            </ChartText>
            <NetworkBadges backgroundColor={theme.background} />
          </View>
          <View className="flex-row items-center gap-[6px]">
            <EthereumIcon size={20} />
            <ChartText
              className="font-runde-semibold text-[21px] leading-[26px]"
              style={{ color: theme.selectedLabel }}
            >
              {assetConfig.balance}
            </ChartText>
          </View>
        </View>

        <View
          className="h-[48px] w-px"
          style={{ backgroundColor: theme.divider }}
        />

        <View className="flex-1 items-center gap-[4px] pl-[25px]">
          <ChartText
            className="font-runde-medium text-[15px] leading-[20px]"
            style={{ color: theme.secondary }}
          >
            Value
          </ChartText>
          <ChartText
            className="font-runde-semibold text-[21px] leading-[26px]"
            style={{ color: theme.selectedLabel }}
          >
            {assetConfig.value}
          </ChartText>
        </View>
      </View>

      <View className="mt-[24px] h-[20px] flex-row items-center gap-[10px]">
        <View
          className="h-px flex-1"
          style={{ backgroundColor: theme.divider }}
        />
        <ChartText
          className="font-runde-medium text-[15px] leading-[20px]"
          style={{ color: theme.secondary }}
        >
          See Breakdown
        </ChartText>
        <SFIcon
          name="chevron.down"
          size={12}
          color={theme.secondary}
          weight="bold"
          fallback="⌄"
        />
        <View
          className="h-px flex-1"
          style={{ backgroundColor: theme.divider }}
        />
      </View>
    </View>
  );
}

export const PortfolioSummary = React.memo(PortfolioSummaryComponent);
