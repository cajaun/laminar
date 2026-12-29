import React, { useLayoutEffect } from "react";
import Animated, { useSharedValue } from "react-native-reanimated";
import { SlotLaneFrame, type SlotLaneProps } from "./slot-lane";
import { SlotRollStrip } from "./slot-roll-strip";
import { SlotWindow } from "./slot-window";

// give separators a thinner default fade than digits
const SYMBOL_FADE_RATIO = 0.1;

type SlotSymbolLaneProps = Omit<SlotLaneProps, "reelTextStyle"> & {
  readonly symbol: string;
  readonly animateIn: boolean;
};

export const SlotSymbolLane = React.memo(function SlotSymbolLane({
  symbol,
  animateIn,
  motionRecipe,
  slotHeight,
  textStyle,
  className,
  shadow,
  ...frame
}: SlotSymbolLaneProps) {
  const current = useSharedValue(animateIn ? 0 : 1);

  useLayoutEffect(() => {
    current.value =
      slotHeight === undefined || !animateIn ? 1 : motionRecipe.driveNumber(1);
  }, [animateIn, current, motionRecipe, slotHeight, symbol]);

  return (
    <SlotLaneFrame
      motionRecipe={motionRecipe}
      {...frame}
      style={{
        ...(slotHeight !== undefined ? { height: slotHeight } : undefined),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {slotHeight === undefined ? (
        <Animated.Text style={textStyle} className={className}>
          {symbol}
        </Animated.Text>
      ) : (
        <SlotWindow
          widthGlyph={symbol}
          slotHeight={slotHeight}
          textStyle={textStyle}
          className={className}
          shadow={shadow}
          defaultFadeSize={slotHeight * SYMBOL_FADE_RATIO}
        >
          <SlotRollStrip
            current={current}
            to={symbol}
            slotHeight={slotHeight}
            motionRecipe={motionRecipe}
            textStyle={textStyle}
            className={className}
          />
        </SlotWindow>
      )}
    </SlotLaneFrame>
  );
});
