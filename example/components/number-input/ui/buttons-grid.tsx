import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { InputButton } from "./input-button";
import { SEND_COLORS } from "./theme";

const items = [
  { label: 1 },
  { label: 2 },
  { label: 3 },
  { label: 4 },
  { label: 5 },
  { label: 6 },
  { label: 7 },
  { label: 8 },
  { label: 9 },
  { label: "." },
  { label: 0 },
  { label: "backspace" },
] as const;

type ButtonsGridProps = {
  readonly onDigit: (digit: number) => void;
  readonly onDecimal: () => void;
  readonly onBackspace: () => void;
  readonly onReset?: () => void;
};

export const ButtonsGrid = React.memo(function ButtonsGrid({
  onDigit,
  onDecimal,
  onReset,
  onBackspace,
}: ButtonsGridProps) {
  return (
    <View style={styles.container}>
      {items.map(({ label }) => {
        return (
          <InputButton
            key={label}
            style={styles.input}
            onLongPress={() => {
              if (label === "backspace") {
                onReset?.();
              }
            }}
            onPress={() => {
              if (typeof label === "number") {
                onDigit(label);
                return;
              }

              if (label === ".") {
                onDecimal();
                return;
              }

              if (label === "backspace") {
                onBackspace();
              }
            }}
          >
            {typeof label === "number" ? (
              <Text
                className="font-runde-semibold text-center text-[24px] leading-8"
                style={{ color: SEND_COLORS.primary }}
              >
                {label}
              </Text>
            ) : label === "." ? (
              <Text
                className="font-runde-semibold text-center text-[24px] leading-8"
                style={{ color: SEND_COLORS.primary }}
              >
                .
              </Text>
            ) : (
              <SymbolView
                name="chevron.backward"
                weight="bold"
                size={18}
                tintColor={SEND_COLORS.primary}
              />
            )}
          </InputButton>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 21,
    marginBottom: 17,
  },
  input: {
    alignItems: "center",
    height: 63,
    justifyContent: "center",
    width: "33.33%",
  },
});
