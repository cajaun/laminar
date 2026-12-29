import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Text } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { SlotLaneFrame, type SlotLaneProps } from "./slot-lane";
import { SlotRollStrip } from "./slot-roll-strip";
import { SlotWindow } from "./slot-window";

type SlotRisingDigitLaneProps = SlotLaneProps & {
  readonly digit: number;
  readonly initialDigit?: number;
  readonly animateIn: boolean;
};

export const SlotRisingDigitLane = React.memo(function SlotRisingDigitLane({
  digit,
  initialDigit,
  animateIn,
  motionRecipe,
  slotHeight,
  textStyle,
  reelTextStyle,
  className,
  shadow,
  ...frame
}: SlotRisingDigitLaneProps) {
  const shouldAnimateIn =
    initialDigit !== undefined ? initialDigit !== digit : animateIn;
  const previousDigitRef = useRef(initialDigit ?? digit);
  const fromDigitRef = useRef<number | undefined>(
    initialDigit ?? (animateIn ? undefined : digit)
  );
  const fromDigit =
    previousDigitRef.current !== digit
      ? previousDigitRef.current
      : fromDigitRef.current;
  const hasInitializedRef = useRef(false);
  const isDrivenRef = useRef(false);
  const current = useSharedValue(shouldAnimateIn ? 0 : 1);

  useLayoutEffect(() => {
    if (slotHeight === undefined) {
      return;
    }

    const previousDigit = previousDigitRef.current;
    const isFirstRun = !hasInitializedRef.current;
    const digitChanged = !isFirstRun && previousDigit !== digit;

    hasInitializedRef.current = true;
    previousDigitRef.current = digit;

    if (isFirstRun && !shouldAnimateIn) {
      current.value = 1;
    } else if (digitChanged || !isDrivenRef.current) {
      if (digitChanged) {
        fromDigitRef.current = previousDigit;
        current.value = 0;
      }
      current.value = motionRecipe.driveNumber(1);
    }

    isDrivenRef.current = true;
  }, [current, digit, motionRecipe, shouldAnimateIn, slotHeight]);

  // reanimated cancels animations when effects detach so drive them again later
  useEffect(
    () => () => {
      isDrivenRef.current = false;
    },
    []
  );

  return (
    <SlotLaneFrame motionRecipe={motionRecipe} {...frame}>
      {slotHeight === undefined ? (
        <Text style={textStyle} className={className}>
          {digit}
        </Text>
      ) : (
        <SlotWindow
          widthGlyph={digit}
          slotHeight={slotHeight}
          textStyle={textStyle}
          className={className}
          shadow={shadow}
        >
          <SlotRollStrip
            current={current}
            from={fromDigit}
            to={digit}
            slotHeight={slotHeight}
            motionRecipe={motionRecipe}
            textStyle={reelTextStyle ?? textStyle}
            className={className}
          />
        </SlotWindow>
      )}
    </SlotLaneFrame>
  );
});
