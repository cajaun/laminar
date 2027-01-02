import React from "react";
import { View } from "react-native";
import type { MorphingAsset } from "@/components/morphing-chart/ui/assets/asset-config";
import { EthereumIcon } from "@/components/morphing-chart/ui/assets/ethereum-icon";
import { SFIcon } from "@/components/morphing-chart/ui/primitives/sf-icon";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

type AssetHeaderProps = {
  asset: MorphingAsset;
  width: number;
};

function AssetHeaderComponent({ asset, width }: AssetHeaderProps) {
  const theme = useMorphingChartTheme();

  return (
    <View className="max-w-[560px]" style={{ width }}>
      <View
        className="h-[5px] w-[36px] self-center rounded-full"
        style={{ backgroundColor: theme.headerHandle }}
      />
      <View className="mt-[24px] flex-row items-start justify-between">
        <EthereumIcon size={56} />
        <View className="-mt-[2px] flex-row items-center gap-[14px]">
          <SFIcon
            name="star.fill"
            size={26}
            color={theme.favorite}
            weight="regular"
            fallback="★"
          />
          <SFIcon
            name="ellipsis"
            size={21}
            color={theme.icon}
            weight="bold"
            fallback="•••"
            fallbackSize={9}
          />
        </View>
      </View>
    </View>
  );
}

export const AssetHeader = React.memo(AssetHeaderComponent);
