import React, { useLayoutEffect, useRef, type ReactNode } from "react";
import { View, type StyleProp, type TextStyle } from "react-native";
import type { LaminarAlign } from "../types";
import { useCommitted } from "../hooks/use-committed";
import { SlotsRun, type SlotsRunProps } from "./slots-run";
import { TickerRun, type TickerRunProps } from "./ticker-run";

const switchStyle = {
  position: "relative",
  alignSelf: "flex-start",
} as const;

const fullWidthStyle = {
  width: "100%",
} as const;

const hiddenLayerStyle = {
  position: "absolute",
  left: 0,
  top: 0,
  opacity: 0,
} as const;

// list the inputs that both numeric renderers read
export type NumericRunContent = {
  readonly value: string;
  readonly align: LaminarAlign;
  readonly fontSize?: number;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly ready?: boolean;
};

type NumericRunSwitchProps = {
  readonly mode: "slots" | "ticker";
  readonly content: NumericRunContent;
  readonly slots: Omit<SlotsRunProps, keyof NumericRunContent | "handoff">;
  readonly ticker: Omit<TickerRunProps, keyof NumericRunContent>;
  readonly fillWidth: boolean;
  // keep hidden slot reels mounted with this value during ticker mode
  readonly preloadValue?: string;
};

// render one numeric mode so the inactive mode cannot affect the handoff
export const NumericRunSwitch = ({
  mode,
  content,
  slots,
  ticker,
  fillWidth,
  preloadValue,
}: NumericRunSwitchProps) => {
  const isSlots = mode === "slots";
  const { fromValue } = slots;
  // count each return to slots so mounted reels restart from the ticker value
  const { handoff } = useCommitted<{
    readonly isSlots: boolean;
    readonly handoff: number;
  }>((committed) => {
    if (committed === undefined) return { isSlots, handoff: 0 };
    if (committed.isSlots === isSlots) return committed;

    return { isSlots, handoff: committed.handoff + (isSlots ? 1 : 0) };
  });
  const lastSlotsFromValue = useRef(fromValue);
  useLayoutEffect(() => {
    if (isSlots) {
      lastSlotsFromValue.current = fromValue;
    }
  }, [fromValue, isSlots]);

  const fillStyle = fillWidth ? fullWidthStyle : undefined;

  return (
    <View style={[switchStyle, fillStyle]}>
      {isSlots || preloadValue !== undefined ? (
        <View style={isSlots ? fillStyle : hiddenLayerStyle}>
          <SlotsRun
            {...content}
            {...slots}
            value={isSlots ? content.value : (preloadValue ?? content.value)}
            fromValue={isSlots ? fromValue : lastSlotsFromValue.current}
            handoff={handoff}
          />
        </View>
      ) : null}
      {isSlots ? null : <TickerRun {...content} {...ticker} />}
    </View>
  );
};
