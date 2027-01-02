import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { useCommitted } from "../hooks/use-committed";
import { useInputLanes } from "../hooks/use-input-lanes";
import { useLeadingAnimation } from "../hooks/use-leading-animation";
import { useNumericLanes } from "../hooks/use-numeric-lanes";
import { useSlotMetrics } from "../hooks/use-slot-metrics";
import { useValueTransition } from "../hooks/use-value-transition";
import { useVisibleContent } from "../hooks/use-visible-content";
import { isFittedSlotMode } from "../model/render-plan";
import {
  findLaneChangeStart,
  getSlotLanes,
  type SlotLane,
} from "../model/slot-lanes";
import type {
  LaminarAlign,
  LaminarShadow,
  MotionRecipe,
  NumericFlowDirection,
  SlotMode,
} from "../types";
import { LeadingElement } from "./leading-element";
import { rowAlignStyles, rowStyle } from "./row-styles";
import { FittedViewport } from "./slots/fitted-viewport";
import { SlotDigitLane } from "./slots/slot-digit-lane";
import { SlotRisingDigitLane } from "./slots/slot-rising-digit-lane";
import { SlotSymbolLane } from "./slots/slot-symbol-lane";
import { SlotTextLane } from "./slots/slot-text-lane";

const heightProbeStyle = {
  position: "absolute",
  left: 0,
  top: 0,
  opacity: 0,
  includeFontPadding: false,
  letterSpacing: 0,
} as const;

export type SlotsRunProps = {
  readonly value: string;
  readonly fromValue?: string;
  // restart mounted reels from the previous value when this count changes
  readonly handoff?: number;
  readonly motionRecipe: MotionRecipe;
  readonly align: LaminarAlign;
  readonly fontSize?: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly ready?: boolean;
  readonly shadow?: LaminarShadow;
  readonly slotMode?: SlotMode;
  readonly locale?: string;
  readonly caretIndex?: number;
  // exclude leading content because the run measures its visible element
  readonly fitContentWidth?: number;
};

// place prefix symbols beside reusable digit reels
export const SlotsRun = React.memo(function SlotsRun({
  value,
  fromValue,
  handoff = 0,
  motionRecipe,
  align,
  fontSize,
  textStyle,
  className,
  leading,
  leadingKey,
  leadingGap = 0,
  ready = true,
  shadow = false,
  slotMode = "standard",
  locale,
  caretIndex,
  fitContentWidth,
}: SlotsRunProps) {
  const isFitted = isFittedSlotMode(slotMode);
  const visible = useVisibleContent(
    { value, leading, leadingKey, leadingGap },
    ready
  );
  const {
    elementEnterTransition,
    elementExitTransition,
    isLeadingChange,
    isLeadingSwap,
  } = useLeadingAnimation({
    leading: visible.leading,
    leadingKey: visible.leadingKey,
    leadingGap: visible.leadingGap,
    motionRecipe,
  });
  const { units, leadLength, direction } = useNumericLanes(visible.value);
  const inputLanes = useInputLanes(
    visible.value,
    units,
    locale,
    caretIndex,
    slotMode === "input"
  );
  const { hasAnimated, valueChanged } = useValueTransition(
    visible.value,
    isLeadingChange
  );
  const lanes = useMemo(
    () =>
      getSlotLanes({
        units,
        slotMode,
        leadLength,
        inputGlyphs: inputLanes?.glyphs,
        inputKeys: inputLanes?.laneKeys,
        fromValue: fromValue === visible.value ? undefined : fromValue,
      }),
    [fromValue, inputLanes, leadLength, slotMode, units, visible.value]
  );
  let changeStart = -1;
  useCommitted<readonly SlotLane[]>((committed) => {
    changeStart =
      committed === undefined
        ? -1
        : findLaneChangeStart(committed, lanes, slotMode);

    return lanes;
  });
  const structureChanged = hasAnimated && changeStart >= 0;
  // animate the fitted row for every value because its width can change
  const layoutChanged = isFitted
    ? valueChanged || isLeadingChange
    : structureChanged;
  const {
    slotHeight,
    slotTextStyle,
    reelTextStyle,
    laneSpacing,
    captureSlotHeight,
  } = useSlotMetrics(textStyle, fontSize, className);
  const exitDirectionRef = useRef<NumericFlowDirection>(0);
  useLayoutEffect(() => {
    exitDirectionRef.current = direction;
  }, [direction]);

  const [leadingWidth, setLeadingWidth] = useState<number>();
  const captureLeadingLayout = useCallback((event: LayoutChangeEvent) => {
    setLeadingWidth(event.nativeEvent.layout.width);
  }, []);

  const renderedLanes = lanes.map((lane, index) => {
    const isAffected = structureChanged && index >= changeStart;
    const shared = {
      isLast: index === lanes.length - 1,
      laneSpacing,
      layoutChanged: layoutChanged && isAffected,
      motionRecipe,
      slotHeight,
      className,
    };

    switch (lane.kind) {
      case "text":
        return (
          <SlotTextLane
            key={lane.key}
            {...shared}
            unit={lane.unit}
            isLead={lane.isLead}
            reelTextStyle={reelTextStyle}
          />
        );
      case "separator":
        return (
          <SlotSymbolLane
            key={lane.key}
            {...shared}
            symbol={lane.unit}
            structureChanged={isAffected}
            animateIn={hasAnimated}
            textStyle={slotTextStyle}
            shadow={shadow}
          />
        );
      case "rising":
        return (
          <SlotRisingDigitLane
            key={lane.key}
            {...shared}
            digit={Number(lane.unit)}
            initialDigit={lane.initialDigit}
            // fitted digits rise into view at full opacity
            structureChanged={isAffected && !isFitted}
            animateIn={hasAnimated}
            textStyle={slotTextStyle}
            reelTextStyle={reelTextStyle}
            shadow={shadow}
          />
        );
      case "reel":
        return (
          <SlotDigitLane
            key={lane.key}
            {...shared}
            digit={Number(lane.unit)}
            initialDigit={lane.initialDigit}
            direction={direction}
            exitDirectionRef={exitDirectionRef}
            handoff={fromValue === undefined ? 0 : handoff}
            // fitted digits rise into view at full opacity
            structureChanged={isAffected && !isFitted}
            animateIn={hasAnimated}
            textStyle={slotTextStyle}
            reelTextStyle={reelTextStyle}
            shadow={shadow}
          />
        );
    }
  });
  const content = (
    <>
      <LeadingElement
        leading={visible.leading}
        leadingKey={visible.leadingKey}
        leadingGap={visible.leadingGap}
        enterTransition={hasAnimated ? motionRecipe.enterTransition : undefined}
        elementEnterTransition={
          isLeadingSwap ? elementEnterTransition : undefined
        }
        exitTransition={motionRecipe.exitTransition}
        elementExitTransition={elementExitTransition}
        onLayout={isFitted ? captureLeadingLayout : undefined}
      />
      <Animated.View
        layout={
          (isFitted ? layoutChanged : isLeadingChange)
            ? motionRecipe.layoutTransition
            : undefined
        }
        style={rowStyle}
      >
        {renderedLanes}
      </Animated.View>
    </>
  );
  // measure the native text line when callers omit font size
  const heightProbe =
    slotHeight === undefined ? (
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        onLayout={captureSlotHeight}
        style={[textStyle, heightProbeStyle]}
        className={className}
      >
        0
      </Text>
    ) : null;

  if (isFitted) {
    return (
      <FittedViewport
        align={align}
        contentWidth={getFittedWidth(
          fitContentWidth,
          visible.leading ? visible.leadingGap : undefined,
          leadingWidth
        )}
        motionRecipe={motionRecipe}
        measurement={heightProbe}
      >
        {content}
      </FittedViewport>
    );
  }

  return (
    <View style={[rowStyle, rowAlignStyles[align]]}>
      {content}
      {heightProbe}
    </View>
  );
});

// wait for both widths before scaling a row with leading content
const getFittedWidth = (
  contentWidth: number | undefined,
  leadingGap: number | undefined,
  leadingWidth: number | undefined
) => {
  if (contentWidth === undefined || leadingGap === undefined) {
    return contentWidth;
  }

  return leadingWidth === undefined
    ? undefined
    : Math.ceil(contentWidth + leadingGap + leadingWidth);
};
