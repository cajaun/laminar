import React from "react";
import { Pressable, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import type { RangeType } from "@/components/morphing-chart/data/chart-data";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

const RANGES: RangeType[] = ["1H", "1D", "1W", "1M", "1Y"];

type PillsProps = {
  width?: number;
  selected: RangeType;
  transitionFrom: SharedValue<RangeType>;
  transitionTo: SharedValue<RangeType>;
  transitionProgress: SharedValue<number>;
  onSelect: (range: RangeType, index: number) => void;
};

type RangePillProps = {
  index: number;
  range: RangeType;
  selectedIndex: number;
  transitionFrom: SharedValue<RangeType>;
  transitionTo: SharedValue<RangeType>;
  transitionProgress: SharedValue<number>;
  onSelect: (range: RangeType, index: number) => void;
};

const RangePill = React.memo(function RangePill({
  index,
  range,
  selectedIndex,
  transitionFrom,
  transitionTo,
  transitionProgress,
  onSelect,
}: RangePillProps) {
  const theme = useMorphingChartTheme();

  const selectionStyle = useAnimatedStyle(
    () => {
      const activeProgress =
        range === transitionTo.value
          ? transitionProgress.value
          : range === transitionFrom.value
            ? 1 - transitionProgress.value
            : 0;

      return {
        opacity: activeProgress,
        transform: [{ scale: activeProgress }],
      };
    },
    [range, transitionFrom, transitionProgress, transitionTo],
  );
  // switch the label at once and let only the circle animate
  const labelStyle = useAnimatedStyle(
    () => ({
      color: range === transitionTo.value ? theme.selectedLabel : theme.icon,
    }),
    [range, theme.icon, theme.selectedLabel, transitionTo],
  );

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: index === selectedIndex }}
      hitSlop={8}
      onPress={() => onSelect(range, index)}
      className="h-[34px] w-[34px] items-center justify-center rounded-full"
    >
      <Animated.View
        pointerEvents="none"
        className="absolute inset-0 rounded-full"
        style={[{ backgroundColor: theme.selectedRange }, selectionStyle]}
      />
      <Animated.Text
        allowFontScaling={false}
        className="font-runde-bold text-[13px] leading-[19px]"
        style={labelStyle}
      >
        {range}
      </Animated.Text>
    </Pressable>
  );
});

function PillsComponent({
  width,
  selected,
  transitionFrom,
  transitionTo,
  transitionProgress,
  onSelect,
}: PillsProps) {
  const selectedIndex = RANGES.indexOf(selected);

  return (
    <View
      className="flex-row items-center justify-between bg-transparent px-[4px]"
      style={width ? { width } : undefined}
      accessibilityRole="tablist"
    >
      {RANGES.map((range, index) => (
        <RangePill
          key={range}
          index={index}
          range={range}
          selectedIndex={selectedIndex}
          transitionFrom={transitionFrom}
          transitionTo={transitionTo}
          transitionProgress={transitionProgress}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

export const Pills = React.memo(PillsComponent);
