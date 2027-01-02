import React from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "@/shared/ui/pressable-scale";

const BUTTON_SIZE = 44;

const buttonStyle = {
  width: BUTTON_SIZE,
  height: BUTTON_SIZE,
  alignItems: "center",
  justifyContent: "center",
  borderRadius: BUTTON_SIZE / 2,
  boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
} as const;

type SliderHeaderProps = {
  readonly avatarColor: string;
  readonly iconColor: string;
  readonly surfaceColor: string;
  readonly onBack: () => void;
};

export const SliderHeader = React.memo(function SliderHeader({
  avatarColor,
  iconColor,
  surfaceColor,
  onBack,
}: SliderHeaderProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 24,
      }}
    >
      <PressableScale
        onPress={onBack}
        style={[buttonStyle, { backgroundColor: avatarColor }]}
      >
        <Text style={{ fontSize: 23, lineHeight: 29 }}>😎</Text>
      </PressableScale>
      <PressableScale
        style={[buttonStyle, { backgroundColor: surfaceColor }]}
      >
        <SymbolView name="clock" tintColor={iconColor} weight="bold" size={25} />
      </PressableScale>
    </View>
  );
});
