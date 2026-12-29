import React, { type ReactElement, type ReactNode } from "react";
import { Text, View, type StyleProp, type TextStyle } from "react-native";
import type { LaminarShadow } from "../../types";
import { resolveShadowOptions, SlotShadow } from "../slot-shadow";

const frameStyle = {
  position: "relative",
  alignSelf: "flex-start",
  overflow: "hidden",
} as const;

const probeStyle = { opacity: 0 } as const;

const cellTextStyle = { textAlign: "center" } as const;

export const stripStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
} as const;

type SlotTextProps = {
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

type SlotCellProps = SlotTextProps & {
  readonly children: ReactNode;
  readonly slotHeight: number;
  readonly row: number;
};

// center glyphs with a view because native text ignores its own height
export const SlotCell = React.memo(function SlotCell({
  children,
  slotHeight,
  row,
  textStyle,
  className,
}: SlotCellProps) {
  return (
    <View
      style={{
        ...stripStyle,
        top: row * slotHeight,
        height: slotHeight,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        style={[textStyle, cellTextStyle]}
        className={className}
      >
        {children}
      </Text>
    </View>
  );
});

type SlotWindowProps = SlotTextProps & {
  // set the lane width from this hidden glyph
  readonly widthGlyph: string | number;
  readonly slotHeight: number;
  readonly shadow?: LaminarShadow;
  readonly defaultFadeSize?: number;
  readonly children: ReactElement;
};

// clip one lane to a single row and fade its edges on request
export const SlotWindow = ({
  widthGlyph,
  slotHeight,
  textStyle,
  className,
  shadow,
  defaultFadeSize,
  children,
}: SlotWindowProps) => {
  const shadowOptions = resolveShadowOptions(shadow);

  return (
    <View collapsable={false} style={[frameStyle, { height: slotHeight }]}>
      <Text
        style={[textStyle, probeStyle, { lineHeight: slotHeight }]}
        className={className}
      >
        {widthGlyph}
      </Text>
      {shadowOptions ? (
        <SlotShadow
          slotHeight={slotHeight}
          viewportHeight={slotHeight}
          color={shadowOptions.color}
          size={shadowOptions.size ?? defaultFadeSize}
        >
          {children}
        </SlotShadow>
      ) : (
        children
      )}
    </View>
  );
};
