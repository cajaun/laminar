import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Text, View, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { ABSENT } from "../../model/direct-lanes";
import type { LaminarShadowOptions, MotionRecipe } from "../../types";
import { SlotShadow } from "../slot-shadow";

// leave room beside each glyph so a narrow lane never cuts a wide digit
const LANE_BLEED_RATIO = 0.25;
const DIGIT_ROWS = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] as const;
const LAST_ROW = DIGIT_ROWS.length - 1;

const windowStyle = {
  position: "absolute",
  top: 0,
  bottom: 0,
  overflow: "hidden",
} as const;

const getWindowInset = (slotHeight: number) => {
  const bleed = Math.ceil(slotHeight * LANE_BLEED_RATIO);

  return {
    window: { left: -bleed, right: -bleed },
    // hold glyphs on the left edge so they fall straight while a lane resizes
    glyph: { paddingLeft: bleed },
  };
};

const stripStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
} as const;

const cellStyle = { flexDirection: "row" } as const;

export type DirectLaneTextProps = {
  readonly allowFontScaling?: boolean;
  readonly className?: string;
  readonly textStyle: StyleProp<TextStyle>;
};

type LaneMotionProps = {
  // use the absent marker when the value does not show this lane
  readonly digit: number;
  // start hidden when the lane joins a value that is already on screen
  readonly animateIn: boolean;
  // follow these digits on the ui thread while an index drives the value
  readonly frames?: readonly number[];
  readonly index?: SharedValue<number>;
  readonly drive: MotionRecipe["driveNumber"];
  // settle the width before the next digit comes into view
  readonly driveWidth: MotionRecipe["driveNumber"];
  // list one width per digit or a single width for a symbol
  readonly glyphWidths: readonly number[];
};

// hold the position on one shared value so tracking and rolling never hand off
const useLaneMotion = ({
  digit,
  animateIn,
  frames,
  index,
  drive,
  driveWidth,
  glyphWidths,
}: LaneMotionProps) => {
  const isVisible = digit !== ABSENT;
  const position = useSharedValue(animateIn ? 0 : Math.max(0, digit));
  const presence = useSharedValue(animateIn || !isVisible ? 0 : 1);
  const glyphWidth = useSharedValue(glyphWidths[Math.max(0, digit)]);
  const isSettledRef = useRef(!animateIn);

  useLayoutEffect(() => {
    if (frames) {
      isSettledRef.current = false;
      return;
    }
    if (isSettledRef.current) {
      isSettledRef.current = false;
      return;
    }

    position.value = drive(Math.max(0, digit));
    presence.value = drive(isVisible ? 1 : 0);
    // keep the last width while a lane leaves
    if (isVisible) glyphWidth.value = driveWidth(glyphWidths[digit]);
  }, [
    digit,
    drive,
    driveWidth,
    frames,
    glyphWidth,
    glyphWidths,
    isVisible,
    position,
    presence,
  ]);

  useAnimatedReaction(
    () => {
      if (!frames || !index) return undefined;

      const sample = Math.round(index.value);
      return frames[Math.max(0, Math.min(frames.length - 1, sample))];
    },
    (next, previous) => {
      if (next === undefined || next === previous) return;

      position.value = Math.max(0, next);
      presence.value = next === ABSENT ? 0 : 1;
      if (next !== ABSENT) glyphWidth.value = glyphWidths[next];
    },
    [frames, glyphWidths, index]
  );

  return { glyphWidth, position, presence };
};

type DirectDigitLaneProps = LaneMotionProps &
  DirectLaneTextProps & {
    readonly laneSpacing: number;
    readonly slotHeight: number;
    readonly shadow?: LaminarShadowOptions;
  };

// place higher digits above lower ones so a rising digit falls into view
export const DirectDigitLane = React.memo(function DirectDigitLane({
  laneSpacing,
  slotHeight,
  shadow,
  allowFontScaling,
  className,
  textStyle,
  ...motion
}: DirectDigitLaneProps) {
  const { glyphWidth, position, presence } = useLaneMotion(motion);
  const inset = useMemo(() => getWindowInset(slotHeight), [slotHeight]);
  const laneStyle = useAnimatedStyle(
    () => ({
      width: (glyphWidth.value + laneSpacing) * presence.value,
      // fade after the lane opens so joining glyphs never overlap
      opacity: presence.value ** 2,
    }),
    [laneSpacing]
  );
  const rollStyle = useAnimatedStyle(
    () => ({
      transform: [{ translateY: (position.value - LAST_ROW) * slotHeight }],
    }),
    [slotHeight]
  );
  const strip = useMemo(
    () => (
      <Animated.View pointerEvents="none" style={[stripStyle, inset.glyph, rollStyle]}>
        {DIGIT_ROWS.map((row) => (
          <View key={row} style={[cellStyle, { height: slotHeight }]}>
            <Text
              allowFontScaling={allowFontScaling}
              className={className}
              numberOfLines={1}
              style={textStyle}
            >
              {row}
            </Text>
          </View>
        ))}
      </Animated.View>
    ),
    [allowFontScaling, className, inset, rollStyle, slotHeight, textStyle]
  );

  return (
    <Animated.View style={[{ height: slotHeight }, laneStyle]}>
      <View style={[windowStyle, inset.window]}>
        {shadow ? (
          <SlotShadow
            slotHeight={slotHeight}
            viewportHeight={slotHeight}
            color={shadow.color}
            size={shadow.size}
          >
            {strip}
          </SlotShadow>
        ) : (
          strip
        )}
      </View>
    </Animated.View>
  );
});

type DirectSymbolLaneProps = LaneMotionProps &
  DirectLaneTextProps & {
    readonly symbol: string;
    readonly laneSpacing: number;
    readonly slotHeight: number;
  };

export const DirectSymbolLane = React.memo(function DirectSymbolLane({
  symbol,
  laneSpacing,
  slotHeight,
  allowFontScaling,
  className,
  textStyle,
  ...motion
}: DirectSymbolLaneProps) {
  const { glyphWidth, presence } = useLaneMotion(motion);
  const inset = useMemo(() => getWindowInset(slotHeight), [slotHeight]);
  const laneStyle = useAnimatedStyle(
    () => ({
      width: (glyphWidth.value + laneSpacing) * presence.value,
      // fade after the lane opens so joining glyphs never overlap
      opacity: presence.value ** 2,
    }),
    [laneSpacing]
  );

  return (
    <Animated.View style={[{ height: slotHeight }, laneStyle]}>
      <View style={[windowStyle, cellStyle, inset.window, inset.glyph]}>
        <Text
          allowFontScaling={allowFontScaling}
          className={className}
          numberOfLines={1}
          style={textStyle}
        >
          {symbol}
        </Text>
      </View>
    </Animated.View>
  );
});
