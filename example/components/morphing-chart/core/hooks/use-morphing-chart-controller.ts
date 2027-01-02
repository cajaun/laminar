import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ChartDataBySource,
  DataSourceOption,
  RangeType,
} from "@/components/morphing-chart/data/chart-data";
import { CHART_DATA_BY_SOURCE } from "@/components/morphing-chart/data/chart-data";
import {
  REFERENCE_GRAPH_EXTENT,
} from "@/components/morphing-chart/core/model/chart-config";
import {
  getCursorLabel,
} from "@/components/morphing-chart/core/model/chart-formatters";
import {
  getCursorDisplayValue,
} from "@/components/morphing-chart/core/model/cursor-values";
import {
  getCachedChartPoints,
  getCachedChartYValues,
} from "@/components/morphing-chart/core/model/series";
import { useChartCursor } from "@/components/morphing-chart/core/hooks/use-chart-cursor";
import { useChartMorph } from "@/components/morphing-chart/core/hooks/use-chart-morph";


type UseMorphingChartControllerOptions = {
  chartWidth: number;
  chartData?: ChartDataBySource;
  initialRange?: RangeType;
  showFill?: boolean;
  source?: DataSourceOption;
};

// coordinate range data chart motion and cursor state
export function useMorphingChartController({
  chartWidth,
  chartData,
  initialRange = "1M",
  showFill = false,
  source = "Revenue",
}: UseMorphingChartControllerOptions) {
  const [selected, setSelected] = useState<RangeType>(initialRange);
  const sourceData = chartData ?? CHART_DATA_BY_SOURCE[source];
  const data = sourceData.chartDataSets[selected];
  const meta = sourceData.rangeMetadata[selected];
  const graphWidth = chartWidth * REFERENCE_GRAPH_EXTENT[selected];
  const points = useMemo(
    () => getCachedChartPoints(data, graphWidth),
    [data, graphWidth],
  );
  const targetYValues = useMemo(() => getCachedChartYValues(data), [data]);
  const {
    animatedFillPath,
    animateTo,
    animatedGraphWidth,
    animatedLinePath,
    hasEndpoint,
    rangeSelectionProgress,
    rangeTransitionFrom,
    rangeTransitionTo,
  } = useChartMorph({
    initialGraphWidth: graphWidth,
    initialYValues: targetYValues,
    initialRange,
    layoutWidth: chartWidth,
    showFill,
  });
  const {
    clearCursor,
    clearCursorReadout,
    cursor,
    cursorIndexShared,
    cursorScale,
    cursorX,
    cursorY,
    fadeProgress,
    isScrubbing,
    panGesture,
    stopScrubbing,
  } = useChartCursor({
    chartWidth,
    graphWidth,
    points,
  });
  const previousSelection = useRef({ source, selected });
  const selectedRef = useRef(selected);
  const pendingRangeAnimationRef = useRef<RangeType | null>(null);
  selectedRef.current = selected;

  // handle source updates and range changes that did not start from a tap
  useLayoutEffect(() => {
    const previous = previousSelection.current;
    const rangeChanged = previous.selected !== selected;
    const sourceChanged = previous.source !== source;

    if (!rangeChanged && !sourceChanged) return;

    previousSelection.current = { source, selected };
    const rangeAnimationAlreadyStarted =
      rangeChanged &&
      !sourceChanged &&
      pendingRangeAnimationRef.current === selected;
    pendingRangeAnimationRef.current = null;
    if (!rangeAnimationAlreadyStarted) {
      animateTo(targetYValues, graphWidth, rangeChanged);
    }

    if (sourceChanged) {
      stopScrubbing();
      clearCursorReadout();
      clearCursor();
    }
  }, [
    animateTo,
    clearCursor,
    clearCursorReadout,
    graphWidth,
    selected,
    source,
    stopScrubbing,
    targetYValues,
  ]);

  const handleRangePress = useCallback(
    (range: RangeType) => {
      const previousRange = selectedRef.current;
      if (range === previousRange) return;

      pendingRangeAnimationRef.current = range;
      selectedRef.current = range;
      // start chart and selector worklets before react reconciles the readouts
      animateTo(
        getCachedChartYValues(sourceData.chartDataSets[range]),
        chartWidth * REFERENCE_GRAPH_EXTENT[range],
        true,
        { from: previousRange, to: range },
      );
      stopScrubbing();
      clearCursorReadout();
      clearCursor();
      setSelected(range);
    },
    [
      animateTo,
      clearCursor,
      clearCursorReadout,
      chartWidth,
      sourceData,
      stopScrubbing,
    ],
  );

  const displayValue = getCursorDisplayValue(meta, cursor);
  // prepare every price before the readout follows the shared index
  const scrubValues = useMemo(
    () =>
      isScrubbing
        ? points.map((point) => getCursorDisplayValue(meta, point))
        : null,
    [isScrubbing, meta, points],
  );
  const cursorLabels = useMemo(
    () =>
      points.map((_point, index) =>
        getCursorLabel(selected, index, points.length),
      ),
    [points, selected],
  );

  return {
    animatedFillPath,
    animatedGraphWidth,
    animatedLinePath,
    cursorIndexShared,
    cursorScale,
    cursorX,
    cursorY,
    cursorLabels,
    displayValue,
    fadeProgress,
    graphWidth,
    hasEndpoint,
    handleRangePress,
    meta,
    panGesture,
    points,
    rangeSelectionProgress,
    rangeTransitionFrom,
    rangeTransitionTo,
    selected,
    scrubValues,
  };
}

export type MorphingChartController = ReturnType<typeof useMorphingChartController>;
