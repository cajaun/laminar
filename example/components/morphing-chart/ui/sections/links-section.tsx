import React from "react";
import { Pressable, View } from "react-native";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import { SFIcon } from "@/components/morphing-chart/ui/primitives/sf-icon";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

type LinksSectionProps = {
  width: number;
};

type LinkPillProps = {
  children: React.ReactNode;
  icon: React.ReactNode;
  width: number;
};

function LinkPill({ children, icon, width }: LinkPillProps) {
  const theme = useMorphingChartTheme();

  return (
    <Pressable
      accessibilityRole="link"
      className="h-[40px] flex-row items-center justify-center gap-[8px] rounded-full"
      style={{ width, backgroundColor: theme.section }}
    >
      {icon}
      <ChartText
        className="font-runde-medium text-[17px] leading-[20px]"
        style={{ color: theme.primary }}
      >
        {children}
      </ChartText>
    </Pressable>
  );
}

function LinksSectionComponent({ width }: LinksSectionProps) {
  const theme = useMorphingChartTheme();

  return (
    <View className="mt-[32px]" style={{ width }}>
      <View className="flex-row items-center gap-[12px]">
        <SFIcon
          name="link"
          size={20}
          color={theme.secondary}
          weight="medium"
          fallback="↗"
          fallbackSize={20}
        />
        <ChartText
          className="font-runde-semibold text-[19px] leading-[24px]"
          style={{ color: theme.primary }}
        >
          Links
        </ChartText>
      </View>

      <View className="mt-[24px] flex-row flex-wrap gap-[12px]">
        <LinkPill
          width={116}
          icon={
            <SFIcon
              name="globe"
              size={18}
              color={theme.secondary}
              weight="medium"
              fallback="◎"
              fallbackSize={18}
            />
          }
        >
          Website
        </LinkPill>
        <LinkPill
          width={130}
          icon={
            <ChartText
              aria-hidden
              className="font-runde-medium text-[20.5px] leading-[20px]"
              style={{ color: theme.secondary }}
            >
              𝕏
            </ChartText>
          }
        >
          X (Twitter)
        </LinkPill>
      </View>
    </View>
  );
}

export const LinksSection = React.memo(LinksSectionComponent);
