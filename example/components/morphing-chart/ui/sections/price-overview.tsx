import React from "react";
import { View, type TextStyle } from "react-native";
import { Laminar } from "react-native-laminar";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import type { RangeMeta } from "@/components/morphing-chart/data/chart-data";
import type { MorphingAsset } from "@/components/morphing-chart/ui/assets/asset-config";
import {
  READOUT_ROLL_DURATION,
  REFERENCE_GRAY,
  REFERENCE_GREEN,
  TREND_ARROW_DURATION,
  TREND_COLOR_DURATION,
} from "@/components/morphing-chart/core/model/chart-config";
import { formatPercent } from "@/components/morphing-chart/core/model/chart-formatters";
import { getCursorDisplayPercent } from "@/components/morphing-chart/core/model/cursor-values";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";
import { SFIcon } from "@/components/morphing-chart/ui/primitives/sf-icon";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

const READOUT_FONT_SIZE = 23.5;
const READOUT_LETTER_SPACING = -0.6;
const READOUT_LINE_HEIGHT = 32;
const priceFormatters = new Map<number, Intl.NumberFormat>();

function formatPrice(value: number, fractionDigits: number) {
  let formatter = priceFormatters.get(fractionDigits);

  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    priceFormatters.set(fractionDigits, formatter);
  }

  return `$${formatter.format(value)}`;
}

type ReadoutProps = Pick<
  React.ComponentProps<typeof Laminar>,
  "animatedText" | "leading" | "align"
> & {
  text: string;
  color: string;
  fontFamily: string;
};

// roll between values at rest and follow the finger in the same place
const Readout = React.memo(function Readout({
  color,
  fontFamily,
  ...readout
}: ReadoutProps) {
  const style: TextStyle = React.useMemo(
    () => ({
      color,
      fontFamily,
      letterSpacing: READOUT_LETTER_SPACING,
      lineHeight: READOUT_LINE_HEIGHT,
    }),
    [color, fontFamily],
  );

  return (
    <Laminar
      {...readout}
      variant="slots"
      slotMode="direct"
      allowFontScaling={false}
      animationPreset="step"
      animationDuration={READOUT_ROLL_DURATION}
      fontSize={READOUT_FONT_SIZE}
      leadingGap={5}
      shadow
      style={style}
    />
  );
});

type PriceOverviewProps = {
  asset: MorphingAsset;
  cursorIndexShared: SharedValue<number>;
  displayValue: number;
  meta: RangeMeta;
  priceFractionDigits: number;
  // hold one price per sample while the readout follows the finger
  scrubValues: readonly number[] | null;
  width: number;
};

export const PriceOverview = React.memo(function PriceOverview({
  asset,
  cursorIndexShared,
  displayValue,
  meta,
  priceFractionDigits,
  scrubValues,
  width,
}: PriceOverviewProps) {
  const theme = useMorphingChartTheme();

  return (
    <View
      className="mt-[10px] flex-row items-end justify-between"
      style={{ width }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <PriceIdentity asset={asset} color={theme.primary} />
        <PriceReadout
          color={theme.primary}
          cursorIndexShared={cursorIndexShared}
          displayValue={displayValue}
          priceFractionDigits={priceFractionDigits}
          scrubValues={scrubValues}
        />
      </View>
      <PercentReadout
        cursorIndexShared={cursorIndexShared}
        displayValue={displayValue}
        meta={meta}
        scrubValues={scrubValues}
      />
    </View>
  );
});

PriceOverview.displayName = "PriceOverview";

const PriceIdentity = React.memo(function PriceIdentity({
  asset,
  color,
}: {
  asset: MorphingAsset;
  color: string;
}) {
  return (
    <View className="h-[32px] flex-row items-center gap-[7px]">
      <ChartText
        className="font-runde-bold text-[23.5px] leading-[32px]"
        style={{ color }}
      >
        Ethereum
      </ChartText>
      {asset === "ethereum" ? (
        <SFIcon
          name="checkmark.seal.fill"
          size={28}
          color="#4CAEFF"
          weight="bold"
          fallback="✓"
          fallbackSize={18}
        />
      ) : null}
    </View>
  );
});

PriceIdentity.displayName = "PriceIdentity";

const PriceReadout = React.memo(function PriceReadout({
  color,
  cursorIndexShared,
  displayValue,
  priceFractionDigits,
  scrubValues,
}: Pick<
  PriceOverviewProps,
  "cursorIndexShared" | "displayValue" | "priceFractionDigits" | "scrubValues"
> & { color: string }) {
  const animatedText = React.useMemo(
    () =>
      scrubValues
        ? {
            index: cursorIndexShared,
            values: scrubValues.map((value) =>
              formatPrice(value, priceFractionDigits),
            ),
          }
        : undefined,
    [cursorIndexShared, priceFractionDigits, scrubValues],
  );

  return (
    <Readout
      text={formatPrice(displayValue, priceFractionDigits)}
      animatedText={animatedText}
      color={color}
      fontFamily="OpenRunde-Bold"
    />
  );
});

PriceReadout.displayName = "PriceReadout";

type TrendMotion = {
  readonly rotation: SharedValue<number>;
  readonly fall: SharedValue<number>;
};

// turn the arrow and fade the color when the percent crosses zero
function useTrendMotion(
  displayPercent: number,
  scrubPercents: readonly number[] | undefined,
  cursorIndexShared: SharedValue<number>,
): TrendMotion {
  const isFalling = useDerivedValue<number>(() => {
    const index = Math.round(cursorIndexShared.value);
    const percent = scrubPercents?.[index] ?? displayPercent;

    return percent < 0 ? 1 : 0;
  }, [cursorIndexShared, displayPercent, scrubPercents]);
  const rotation = useDerivedValue(() =>
    withTiming(isFalling.value * -180, {
      duration: TREND_ARROW_DURATION,
      easing: Easing.out(Easing.quad),
    }),
  );
  const fall = useDerivedValue(() =>
    withTiming(isFalling.value, {
      duration: TREND_COLOR_DURATION,
      easing: Easing.inOut(Easing.quad),
    }),
  );

  return { rotation, fall };
}

const TrendArrow = React.memo(function TrendArrow({
  color,
  rotation,
}: {
  color: string;
  rotation: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <SFIcon
        name="arrow.up"
        size={19}
        color={color}
        weight="bold"
        fallback="↑"
        fallbackSize={20}
      />
    </Animated.View>
  );
});

const PercentReadout = React.memo(function PercentReadout({
  cursorIndexShared,
  displayValue,
  meta,
  scrubValues,
}: Pick<
  PriceOverviewProps,
  "cursorIndexShared" | "displayValue" | "meta" | "scrubValues"
>) {
  const displayPercent = getCursorDisplayPercent(meta, displayValue);
  const scrubPercents = React.useMemo(
    () => scrubValues?.map((value) => getCursorDisplayPercent(meta, value)),
    [meta, scrubValues],
  );
  const animatedText = React.useMemo(
    () =>
      scrubPercents
        ? { index: cursorIndexShared, values: scrubPercents.map(formatPercent) }
        : undefined,
    [cursorIndexShared, scrubPercents],
  );
  const { rotation, fall } = useTrendMotion(
    displayPercent,
    scrubPercents,
    cursorIndexShared,
  );
  const risingStyle = useAnimatedStyle(() => ({ opacity: 1 - fall.value }));
  const fallingStyle = useAnimatedStyle(() => ({
    opacity: fall.value > 0 ? 1 : 0,
  }));
  const risingArrow = React.useMemo(
    () => <TrendArrow color={REFERENCE_GREEN} rotation={rotation} />,
    [rotation],
  );
  const fallingArrow = React.useMemo(
    () => <TrendArrow color={REFERENCE_GRAY} rotation={rotation} />,
    [rotation],
  );
  const text = formatPercent(displayPercent);

  // uncover the gray copy below so the color blends while the digits roll
  return (
    <View style={{ flexShrink: 0 }}>
      <Animated.View className="items-end" style={fallingStyle}>
        <Readout
          text={text}
          animatedText={animatedText}
          align="right"
          color={REFERENCE_GRAY}
          fontFamily="OpenRunde-Semibold"
          leading={fallingArrow}
        />
      </Animated.View>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[{ position: "absolute", top: 0, right: 0 }, risingStyle]}
      >
        <Readout
          text={text}
          animatedText={animatedText}
          align="right"
          color={REFERENCE_GREEN}
          fontFamily="OpenRunde-Semibold"
          leading={risingArrow}
        />
      </Animated.View>
    </View>
  );
});

PercentReadout.displayName = "PercentReadout";
