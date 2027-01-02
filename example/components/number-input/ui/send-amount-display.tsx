import React from "react";
import { Text, View, type TextStyle } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  Keyframe,
  LayoutAnimationConfig,
} from "react-native-reanimated";
import { SymbolView } from "expo-symbols";
import { Laminar } from "react-native-laminar";
import { EthereumGlyph } from "./ethereum-glyph";
import { SEND_COLORS } from "./theme";

const AMOUNT_FONT_SIZE = 72;
const AMOUNT_LINE_HEIGHT = 96;
const CURRENCY_FONT_SIZE = 42;
// line the top of the currency sign up with the top of the digits
const CURRENCY_TOP = 12;
const CONVERSION_HEIGHT = 24;
const SWAP_DURATION = 250;

const swapEasing = Easing.out(Easing.cubic);

const amountStyle: TextStyle = {
  color: SEND_COLORS.primary,
  fontFamily: "OpenRunde-Bold",
  fontSize: AMOUNT_FONT_SIZE,
  lineHeight: AMOUNT_LINE_HEIGHT,
  textAlign: "center",
};

const conversionStyle: TextStyle = {
  color: SEND_COLORS.primary,
  fontFamily: "OpenRunde-Medium",
  fontSize: 15,
  lineHeight: CONVERSION_HEIGHT,
};

const warningStyle: TextStyle = {
  ...conversionStyle,
  color: SEND_COLORS.warning,
};

// shrink the old amount slightly while the new one fades in over it
const replaceExit = new Keyframe({
  0: { opacity: 1, transform: [{ scale: 1 }] },
  100: { opacity: 0, transform: [{ scale: 0.88 }], easing: swapEasing },
}).duration(SWAP_DURATION);

// keep the conversion above the warning so each one leaves toward its own side
const createSwap = (offset: number) => {
  const visible = {
    opacity: 1,
    transform: [{ translateY: 0 }, { scale: 1 }],
  };
  const hidden = {
    opacity: 0,
    transform: [{ translateY: offset }, { scale: 0.94 }],
  };

  return {
    entering: new Keyframe({
      0: hidden,
      100: { ...visible, easing: swapEasing },
    }).duration(SWAP_DURATION),
    exiting: new Keyframe({
      0: visible,
      100: { ...hidden, easing: swapEasing },
    }).duration(SWAP_DURATION),
  };
};

const conversionSwap = createSwap(-8);
const warningSwap = createSwap(10);

const currencySign = (
  <View style={{ height: AMOUNT_LINE_HEIGHT, paddingTop: CURRENCY_TOP }}>
    <Text
      style={{
        color: SEND_COLORS.primary,
        fontFamily: "OpenRunde-Bold",
        fontSize: CURRENCY_FONT_SIZE,
        lineHeight: 50,
      }}
    >
      $
    </Text>
  </View>
);

const fillStyle = { position: "absolute", left: 0, right: 0 } as const;
// shrink long amounts before they reach the edges of the cards
const amountLayerStyle = { ...fillStyle, paddingHorizontal: 18 } as const;

const centeredRowStyle = {
  ...fillStyle,
  height: CONVERSION_HEIGHT,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
} as const;

// roll typed digits and crossfade when max or clear replaces the amount
const Amount = React.memo(function Amount({
  text,
  epoch,
}: {
  readonly text: string;
  readonly epoch: number;
}) {
  return (
    <View style={{ width: "100%", height: AMOUNT_LINE_HEIGHT }}>
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={epoch}
          entering={FadeIn.duration(SWAP_DURATION).easing(swapEasing)}
          exiting={replaceExit}
          style={amountLayerStyle}
        >
          <LayoutAnimationConfig skipEntering skipExiting>
            <Laminar
              text={text}
              variant="slots"
              slotMode="reelStep"
              locale="en-US"
              caretIndex={text.length}
              shadow={{ size: 6 }}
              fontSize={AMOUNT_FONT_SIZE}
              align="center"
              clipToBounds={false}
              leading={currencySign}
              leadingGap={1}
              containerStyle={{ width: "100%", alignSelf: "center" }}
              style={amountStyle}
            />
          </LayoutAnimationConfig>
        </Animated.View>
      </LayoutAnimationConfig>
    </View>
  );
});

// morph the converted amount and swap it for a warning above the balance
const Conversion = React.memo(function Conversion({
  eth,
  warning,
}: {
  readonly eth: string;
  readonly warning?: string;
}) {
  return (
    <View style={{ width: "100%", height: CONVERSION_HEIGHT }}>
      <LayoutAnimationConfig skipEntering>
        {warning === undefined ? (
          <Animated.View
            key="conversion"
            entering={conversionSwap.entering}
            exiting={conversionSwap.exiting}
            style={centeredRowStyle}
          >
            <EthereumGlyph color={SEND_COLORS.primary} size={14} />
            <View style={{ width: 12 }} />
            <Laminar
              text={eth}
              variant="text"
              animationPreset="step"
              fontSize={15}
              clipToBounds={false}
              style={conversionStyle}
            />
            <View style={{ width: 6 }} />
            <SymbolView
              name="arrow.up.arrow.down"
              tintColor={SEND_COLORS.primary}
              weight="bold"
              size={17}
            />
          </Animated.View>
        ) : (
          <Animated.View
            key="warning"
            entering={warningSwap.entering}
            exiting={warningSwap.exiting}
            style={centeredRowStyle}
          >
            <Laminar
              text={warning}
              variant="text"
              animationPreset="step"
              fontSize={15}
              clipToBounds={false}
              style={warningStyle}
            />
          </Animated.View>
        )}
      </LayoutAnimationConfig>
    </View>
  );
});

type SendAmountDisplayProps = {
  readonly text: string;
  readonly eth: string;
  readonly epoch: number;
  readonly warning?: string;
};

export const SendAmountDisplay = React.memo(function SendAmountDisplay({
  text,
  eth,
  epoch,
  warning,
}: SendAmountDisplayProps) {
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 10 }}>
      <Amount text={text} epoch={epoch} />
      <Conversion eth={eth} warning={warning} />
    </View>
  );
});
