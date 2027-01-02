import React from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const PRESSED_SCALE = 1.4;
const PRESS_SPRING = { duration: 200, dampingRatio: 0.9 } as const;
// grow from the baseline so a pressed digit lifts up
const pressOrigin = ["50%", "68%", 0] as const;

type InputButtonProps = {
  readonly children?: React.ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly onPress?: () => void;
  readonly onLongPress?: () => void;
};

export const InputButton = React.memo(function InputButton({
  children,
  style,
  onPress,
  onLongPress,
}: InputButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      delayLongPress={450}
      onLongPress={onLongPress}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(PRESSED_SCALE, PRESS_SPRING);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, PRESS_SPRING);
      }}
      style={style}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            transformOrigin: [...pressOrigin],
          },
          animatedStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
});
