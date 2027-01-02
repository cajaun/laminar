import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  getReelDelta,
  REEL_DIGITS,
  wrapReelPosition,
} from "../../model/digit-reel";
import { arePropsEqualExceptDirection } from "../../model/equality";
import type { NumericFlowDirection } from "../../types";
import { SlotLaneFrame, type SlotLaneProps } from "./slot-lane";
import { SlotCell, SlotWindow, stripStyle } from "./slot-window";

type SlotReelProps = {
  readonly current: SharedValue<number>;
  readonly slotHeight: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// wrap the position on the ui thread so one short wheel covers every turn
const SlotReel = React.memo(function SlotReel({
  current,
  slotHeight,
  textStyle,
  className,
}: SlotReelProps) {
  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [
        { translateY: -wrapReelPosition(current.value) * slotHeight },
      ],
    }),
    [slotHeight]
  );

  return (
    <Animated.View pointerEvents="none" style={[stripStyle, animatedStyle]}>
      {REEL_DIGITS.map((digit, row) => (
        <SlotCell
          key={row}
          row={row}
          slotHeight={slotHeight}
          textStyle={textStyle}
          className={className}
        >
          {digit}
        </SlotCell>
      ))}
    </Animated.View>
  );
});

type SlotDigitLaneProps = SlotLaneProps & {
  readonly digit: number;
  readonly initialDigit?: number;
  readonly direction: NumericFlowDirection;
  // read the latest flow when the lane leaves without another render
  readonly exitDirectionRef: RefObject<NumericFlowDirection>;
  readonly animateIn: boolean;
  readonly handoff?: number;
};

export const SlotDigitLane = React.memo(
  function SlotDigitLane({
    digit,
    initialDigit,
    direction,
    exitDirectionRef,
    animateIn,
    handoff = 0,
    motionRecipe,
    slotHeight,
    textStyle,
    reelTextStyle,
    className,
    shadow,
    ...frame
  }: SlotDigitLaneProps) {
    const startDigit = initialDigit ?? digit;
    const current = useSharedValue(
      initialDigit === undefined && animateIn
        ? digit - Math.max(digit, 1) * (direction || 1)
        : startDigit
    );
    // track the unbounded target and the last target sent to the ui thread
    const reelRef = useRef<{
      digit: number;
      target: number;
      driven: number | null | undefined;
    }>({ digit: startDigit, target: startDigit, driven: undefined });
    const motionRecipeRef = useRef(motionRecipe);
    const handoffRef = useRef(handoff);

    useLayoutEffect(() => {
      const reel = reelRef.current;
      motionRecipeRef.current = motionRecipe;

      // continue a mounted reel from the digit that the ticker showed last
      if (handoffRef.current !== handoff) {
        handoffRef.current = handoff;

        if (handoff > 0) {
          const shownDigit = initialDigit ?? digit;
          reel.digit = shownDigit;
          reel.target = shownDigit;
          reel.driven = shownDigit;
          current.value = shownDigit;
        }
      }

      reel.target += getReelDelta(reel.digit, digit, direction);
      reel.digit = digit;

      const startsSettled =
        reel.driven === undefined && !animateIn && initialDigit === undefined;

      // keep unchanged reels still when direction changes
      if (reel.driven === reel.target) return;
      reel.driven = reel.target;

      if (!startsSettled) {
        current.value = motionRecipe.driveNumber(reel.target);
      }
    }, [
      animateIn,
      current,
      digit,
      direction,
      handoff,
      initialDigit,
      motionRecipe,
    ]);

    useEffect(
      () => () => {
        const reel = reelRef.current;

        // clear the driven target so a restored screen returns to its digit
        reel.driven = null;
        current.value = motionRecipeRef.current.driveNumber(
          reel.target +
            Math.max(reel.digit, 1) * (exitDirectionRef.current || 1)
        );
      },
      [current, exitDirectionRef]
    );

    // preserve the reel element so a shadow skips it when the lane renders
    const reel = useMemo(
      () =>
        slotHeight === undefined ? null : (
          <SlotReel
            current={current}
            slotHeight={slotHeight}
            textStyle={reelTextStyle ?? textStyle}
            className={className}
          />
        ),
      [className, current, reelTextStyle, slotHeight, textStyle]
    );

    return (
      <SlotLaneFrame motionRecipe={motionRecipe} {...frame}>
        {slotHeight === undefined || reel === null ? (
          <Text style={textStyle} className={className}>
            {digit}
          </Text>
        ) : (
          <SlotWindow
            widthGlyph="0"
            slotHeight={slotHeight}
            textStyle={textStyle}
            className={className}
            shadow={shadow}
          >
            {reel}
          </SlotWindow>
        )}
      </SlotLaneFrame>
    );
  },
  // a new direction matters only to the digit that changes with it
  (previous, next) =>
    previous.digit === next.digit &&
    arePropsEqualExceptDirection(previous, next)
);
