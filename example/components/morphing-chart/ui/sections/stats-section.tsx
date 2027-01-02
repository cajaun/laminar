import React from "react";
import { View } from "react-native";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import { REFERENCE_GRAY } from "@/components/morphing-chart/core/model/chart-config";
import { SFIcon } from "@/components/morphing-chart/ui/primitives/sf-icon";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

type StatsSectionProps = {
  width: number;
};

type StatRowProps = {
  icon: React.ComponentProps<typeof SFIcon>;
  label: string;
  value: string;
  highlighted?: boolean;
  theme: ReturnType<typeof useMorphingChartTheme>;
};

function StatRow({ icon, label, value, highlighted = false, theme }: StatRowProps) {
  return (
    <View
      className={`h-[48px] flex-row items-center justify-between px-[12px] ${
        highlighted ? "rounded-[16px]" : ""
      }`}
      style={highlighted ? { backgroundColor: theme.section } : undefined}
    >
      <View className="flex-row items-center gap-[12px]">
        <SFIcon {...icon} />
        <ChartText
          className="font-runde-medium text-[17px] leading-[24px]"
          style={{ color: theme.secondary }}
        >
          {label}
        </ChartText>
      </View>
      <ChartText
        className="font-runde-medium text-[17px] leading-[24px]"
        style={{ color: theme.primary }}
      >
        {value}
      </ChartText>
    </View>
  );
}

function StatsSectionComponent({ width }: StatsSectionProps) {
  const theme = useMorphingChartTheme();

  return (
    <View className="mt-[40px]" style={{ width }}>
      <View className="flex-row items-center gap-[16px]">
        <View className="h-px flex-1" style={{ backgroundColor: theme.divider }} />
        <ChartText
          className="font-runde-semibold text-[15px] leading-[20px]"
          style={{ color: theme.secondary }}
        >
          STATS
        </ChartText>
        <View className="h-px flex-1" style={{ backgroundColor: theme.divider }} />
      </View>

      <View className="mt-[28px] flex-row items-center">
        <View className="flex-1 items-center gap-[4px]">
          <ChartText
            className="font-runde-medium text-[19px] leading-[24px]"
            style={{ color: theme.secondary }}
          >
            Rank
          </ChartText>
          <ChartText
            className="font-runde-semibold text-[22.5px] leading-[28px]"
            style={{ color: theme.primary }}
          >
            #76
          </ChartText>
        </View>
        <View className="h-[48px] w-px" style={{ backgroundColor: theme.divider }} />
        <View className="flex-1 items-center gap-[4px]">
          <ChartText
            className="font-runde-medium text-[19px] leading-[24px]"
            style={{ color: theme.secondary }}
          >
            Market Cap
          </ChartText>
          <ChartText
            className="font-runde-semibold text-[22.5px] leading-[28px]"
            style={{ color: theme.primary }}
          >
            $994.4m
          </ChartText>
        </View>
      </View>

      <View className="mt-[32px] gap-[4px]">
        <StatRow
          icon={{
            name: "chart.line.uptrend.xyaxis",
            size: 24,
            color: REFERENCE_GRAY,
            weight: "medium",
            fallback: "⌁",
            fallbackSize: 24,
          }}
          label="24h Volume"
          value="$0"
          theme={theme}
        />
        <StatRow
          icon={{
            name: "chart.bar",
            size: 24,
            color: REFERENCE_GRAY,
            weight: "medium",
            fallback: "▥",
            fallbackSize: 22,
          }}
          label="Total Supply"
          value="10,633,303,296"
          highlighted
          theme={theme}
        />
        <StatRow
          icon={{
            name: "chart.pie",
            size: 24,
            color: REFERENCE_GRAY,
            weight: "medium",
            fallback: "◷",
            fallbackSize: 22,
          }}
          label="Circulating Supply"
          value="10,633,303,296"
          theme={theme}
        />
      </View>

      
    </View>
  );
}

export const StatsSection = React.memo(StatsSectionComponent);
