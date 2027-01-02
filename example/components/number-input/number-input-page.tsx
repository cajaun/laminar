import React, { useCallback } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  formatAmount,
  formatEth,
  getBalanceWarning,
  isOverBalance,
  useSendAmount,
} from "./core";
import {
  AssetCard,
  ButtonsGrid,
  ContinueButton,
  RecipientField,
  SEND_COLORS,
  SendAmountDisplay,
  SendHeader,
} from "./ui";

const HORIZONTAL_INSET = 28;

const SendForm = React.memo(function SendForm() {
  const {
    amount,
    attempts,
    epoch,
    isMax,
    addDecimal,
    appendDigit,
    applyMax,
    backspace,
    clear,
  } = useSendAmount();
  const isOver = isOverBalance(amount);

  return (
    <View style={{ flex: 1 }}>
      <SendAmountDisplay
        text={formatAmount(amount)}
        eth={formatEth(amount)}
        epoch={epoch}
        warning={isOver ? getBalanceWarning(attempts) : undefined}
      />
      <AssetCard isMax={isMax} onMax={applyMax} />
      <ButtonsGrid
        onDigit={appendDigit}
        onDecimal={addDecimal}
        onBackspace={backspace}
        onReset={clear}
      />
      <ContinueButton enabled={Number(amount) > 0 && !isOver} />
    </View>
  );
});

function NumberInputPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const close = useCallback(() => router.back(), [router]);

  return (
    <View
      style={{
        flex: 1,
        // cover the home indicator area that the parent insets
        marginBottom: -insets.bottom,
        paddingHorizontal: HORIZONTAL_INSET,
        paddingTop: insets.top + 11,
        paddingBottom: insets.bottom + 17,
        backgroundColor: SEND_COLORS.background,
      }}
    >
      <StatusBar style="dark" />
      <SendHeader onClose={close} />
      <View style={{ height: 17 }} />
      <RecipientField />
      <SendForm />
    </View>
  );
}

export const NumberInputDemoPage = React.memo(NumberInputPage);
