import React from "react";
import {
  GestureDetector,
  type ComposedGesture,
} from "react-native-gesture-handler";
import type { SharedValue } from "react-native-reanimated";
import { View } from "react-native";
import type { RangeType } from "@/components/morphing-chart/data/chart-data";
import { CHART_HEIGHT } from "@/components/morphing-chart/core/model/geometry";
import {
  ChartCanvas,
  type ChartCanvasProps,
} from "@/components/morphing-chart/core/components/chart-canvas";
import { CursorLabel } from "@/components/morphing-chart/core/components/cursor-label";
import { Pills } from "@/components/morphing-chart/core/components/pills";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

type ChartAreaProps = Pick<
  ChartCanvasProps,
  | "animatedGraphWidth"
  | "cursorScale"
  | "cursorX"
  | "cursorY"
  | "fadeProgress"
  | "fillBottomColor"
  | "fillTopColor"
  | "futureLineColor"
  | "hasEndpoint"
  | "lineColor"
  | "animatedFillPath"
  | "animatedLinePath"
  | "showFill"
> & {
  chartWidth: number;
  contentWidth: number;
  cursorIndexShared: SharedValue<number>;
  cursorLabels: readonly string[];
  onRangeSelect: (range: RangeType) => void;
  panGesture: ComposedGesture;
  rangeSelectionProgress: SharedValue<number>;
  rangeTransitionFrom: SharedValue<RangeType>;
  rangeTransitionTo: SharedValue<RangeType>;
  selected: RangeType;
};

// place the plot cursor label and range selector together
export const ChartArea = React.memo(function ChartArea({
  animatedGraphWidth,
  animatedFillPath,
  animatedLinePath,
  chartWidth,
  contentWidth,
  cursorIndexShared,
  cursorLabels,
  cursorScale,
  cursorX,
  cursorY,
  fadeProgress,
  fillBottomColor,
  fillTopColor,
  futureLineColor,
  hasEndpoint,
  lineColor,
  onRangeSelect,
  panGesture,
  rangeSelectionProgress,
  rangeTransitionFrom,
  rangeTransitionTo,
  selected,
  showFill,
}: ChartAreaProps) {
  const theme = useMorphingChartTheme();

  return (
    <>
      <ChartSurface
        animatedFillPath={animatedFillPath}
        animatedGraphWidth={animatedGraphWidth}
        animatedLinePath={animatedLinePath}
        chartWidth={chartWidth}
        cursorIndexShared={cursorIndexShared}
        cursorLabels={cursorLabels}
        cursorScale={cursorScale}
        cursorX={cursorX}
        cursorY={cursorY}
        fadeProgress={fadeProgress}
        fillBottomColor={fillBottomColor}
        fillTopColor={fillTopColor}
        futureLineColor={futureLineColor}
        hasEndpoint={hasEndpoint}
        lineColor={lineColor}
        panGesture={panGesture}
        showFill={showFill}
      />

      <RangeSelector
        contentWidth={contentWidth}
        onRangeSelect={onRangeSelect}
        rangeSelectionProgress={rangeSelectionProgress}
        rangeTransitionFrom={rangeTransitionFrom}
        rangeTransitionTo={rangeTransitionTo}
        selected={selected}
      />

      <View
        className="mt-[31px] h-px"
        style={{ width: contentWidth, backgroundColor: theme.chartDivider }}
      />
    </>
  );
});

ChartArea.displayName = "ChartArea";

type ChartSurfaceProps = Pick<
  ChartAreaProps,
  | "animatedFillPath"
  | "animatedGraphWidth"
  | "animatedLinePath"
  | "chartWidth"
  | "cursorIndexShared"
  | "cursorLabels"
  | "cursorScale"
  | "cursorX"
  | "cursorY"
  | "fadeProgress"
  | "fillBottomColor"
  | "fillTopColor"
  | "futureLineColor"
  | "hasEndpoint"
  | "lineColor"
  | "panGesture"
  | "showFill"
>;

const ChartSurface = React.memo(function ChartSurface({
  animatedFillPath,
  animatedGraphWidth,
  animatedLinePath,
  chartWidth,
  cursorIndexShared,
  cursorLabels,
  cursorScale,
  cursorX,
  cursorY,
  fadeProgress,
  fillBottomColor,
  fillTopColor,
  futureLineColor,
  hasEndpoint,
  lineColor,
  panGesture,
  showFill,
}: ChartSurfaceProps) {
  return (
    <View
      className="mt-[33px] overflow-visible"
      style={{ width: chartWidth, height: CHART_HEIGHT }}
    >
      <GestureDetector gesture={panGesture}>
        <View
          className="relative"
          style={{ width: chartWidth, height: CHART_HEIGHT }}
        >
          <ChartCanvas
            animatedGraphWidth={animatedGraphWidth}
            chartWidth={chartWidth}
            cursorScale={cursorScale}
            cursorX={cursorX}
            cursorY={cursorY}
            fadeProgress={fadeProgress}
            fillBottomColor={fillBottomColor}
            fillTopColor={fillTopColor}
            futureLineColor={futureLineColor}
            hasEndpoint={hasEndpoint}
            lineColor={lineColor}
            animatedFillPath={animatedFillPath}
            animatedLinePath={animatedLinePath}
            showFill={showFill}
          />
          <CursorLabel
            chartWidth={chartWidth}
            cursorIndexShared={cursorIndexShared}
            cursorLabels={cursorLabels}
            cursorX={cursorX}
            fadeProgress={fadeProgress}
          />
        </View>
      </GestureDetector>
    </View>
  );
});

ChartSurface.displayName = "ChartSurface";

type RangeSelectorProps = {
  contentWidth: number;
  onRangeSelect: (range: RangeType) => void;
  rangeSelectionProgress: SharedValue<number>;
  rangeTransitionFrom: SharedValue<RangeType>;
  rangeTransitionTo: SharedValue<RangeType>;
  selected: RangeType;
};

const RangeSelector = React.memo(function RangeSelector({
  contentWidth,
  onRangeSelect,
  rangeSelectionProgress,
  rangeTransitionFrom,
  rangeTransitionTo,
  selected,
}: RangeSelectorProps) {
  return (
    <View className="mt-[8px]">
      <Pills
        width={Math.min(278, contentWidth)}
        selected={selected}
        transitionFrom={rangeTransitionFrom}
        transitionTo={rangeTransitionTo}
        transitionProgress={rangeSelectionProgress}
        onSelect={onRangeSelect}
      />
    </View>
  );
});

RangeSelector.displayName = "RangeSelector";
