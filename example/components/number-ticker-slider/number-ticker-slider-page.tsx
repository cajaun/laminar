import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { DemoPageProps } from "@/components/morph-demo/demo-pages/types";
import { useDemoTheme } from "@/components/morph-demo/demo-theme";
import { useNumberTickerSlider } from "./core";
import {
  EarningsSummary,
  GrowthChart,
  InitialDeposit,
  SliderHeader,
  getNumberTickerSliderColors,
} from "./ui";

function NumberTickerSliderPage({ height, width }: DemoPageProps) {
  const theme = useDemoTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = React.useCallback(() => router.back(), [router]);
  const colors = getNumberTickerSliderColors(theme.isDark, theme.background);
  const { progress, store } = useNumberTickerSlider();
  const horizontalInset = Math.min(32, Math.max(24, width * 0.082));
  const contentWidth = Math.max(0, width - horizontalInset * 2);
  const chartHeight = Math.min(240, Math.max(170, height * 0.267));

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: insets.top + 4,
        justifyContent: "space-between",
      }}
    >
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <View style={{ gap: 21 }}>
        <SliderHeader
          avatarColor={colors.avatar}
          iconColor={colors.primary}
          surfaceColor={colors.headerSurface}
          onBack={goBack}
        />
        <EarningsSummary
          store={store}
          width={contentWidth}
          isDark={theme.isDark}
          secondaryColor={colors.secondary}
        />
      </View>

      <View style={{ width: contentWidth, alignSelf: "center" }}>
        <GrowthChart
          width={contentWidth}
          height={chartHeight}
          axisColor={colors.secondary}
          isDark={theme.isDark}
        />
      </View>

      <InitialDeposit
        store={store}
        progress={progress}
        contentWidth={contentWidth}
        horizontalInset={horizontalInset}
        primaryColor={colors.primary}
        secondaryColor={colors.secondary}
        accentColor={colors.accent}
        trackColor={colors.track}
      />
    </View>
  );
}

export const NumberTickerSliderDemoPage = React.memo(NumberTickerSliderPage);
