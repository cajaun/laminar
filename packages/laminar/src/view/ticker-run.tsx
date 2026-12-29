import React, { type ReactNode } from "react";
import type { StyleProp, TextStyle } from "react-native";
import { useVisibleContent } from "../hooks/use-visible-content";
import type {
  LaminarAlign,
  LaminarAnimatedText,
  MotionRecipe,
} from "../types";
import { FlowTickerRun } from "./ticker/flow-ticker-run";
import { NativeTickerRun } from "./ticker/native-ticker-run";

export type TickerRunProps = {
  readonly value: string;
  readonly animatedText?: LaminarAnimatedText;
  readonly motionRecipe: MotionRecipe;
  readonly align: LaminarAlign;
  readonly fontSize?: number;
  readonly fractionScale?: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly ready?: boolean;
};

// update either a native animated text field or the react ticker
export const TickerRun = React.memo(function TickerRun({
  value,
  animatedText,
  motionRecipe,
  leading,
  leadingKey,
  leadingGap = 0,
  fractionScale = 1,
  ready = true,
  ...textProps
}: TickerRunProps) {
  const visible = useVisibleContent(
    { value, leading, leadingKey, leadingGap },
    ready,
  );

  return animatedText ? (
    <NativeTickerRun
      {...textProps}
      {...visible}
      animatedText={animatedText}
      fractionScale={fractionScale}
    />
  ) : (
    <FlowTickerRun
      {...textProps}
      {...visible}
      motionRecipe={motionRecipe}
      fractionScale={fractionScale}
    />
  );
});
