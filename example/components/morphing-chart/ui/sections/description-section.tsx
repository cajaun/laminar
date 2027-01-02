import React from "react";
import { View } from "react-native";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import { ETHEREUM_DESCRIPTION_PARAGRAPHS } from "@/components/morphing-chart/ui/content";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

const PARAGRAPH_LINE_WIDTHS = [13, 7.5, 10] as const;

function ParagraphIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 15, gap: 2.4 }}>
      {PARAGRAPH_LINE_WIDTHS.map((width) => (
        <View
          key={width}
          style={{ width, height: 1.5, borderRadius: 1, backgroundColor: color }}
        />
      ))}
    </View>
  );
}

type DescriptionSectionProps = {
  width: number;
};

function DescriptionSectionComponent({ width }: DescriptionSectionProps) {
  const theme = useMorphingChartTheme();

  return (
    <View className="mt-[28px]" style={{ width }}>
      <View className="flex-row items-center gap-[10px]">
        <ParagraphIcon color={theme.secondary} />
        <ChartText
          className="font-runde-semibold text-[16.5px] leading-[24px]"
          style={{ color: theme.primary }}
        >
          Description
        </ChartText>
      </View>
      <View className="mt-[8px]">
        {ETHEREUM_DESCRIPTION_PARAGRAPHS.map((paragraph, index) => (
          <ChartText
            key={paragraph.slice(0, 24)}
            className={`${index > 0 ? "mt-[14px] " : ""}font-runde-medium text-[16.25px] leading-[24px]`}
            style={{ color: theme.secondary }}
          >
            {paragraph}
          </ChartText>
        ))}
      </View>
    </View>
  );
}

export const DescriptionSection = React.memo(DescriptionSectionComponent);
