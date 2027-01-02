import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { enableFreeze } from "react-native-screens";
import { Platform, useColorScheme, View } from "react-native";
import "../global.css";

// Inactive native-stack screens should not reconcile while a new route is
// mounting. This keeps the catalog's demo tree out of the chart transition.
enableFreeze(true);

export default function RootLayout() {
  const isDark = useColorScheme() === "dark";
  const isLiquidGlass = isLiquidGlassAvailable();
  const [loaded] = useFonts({
    "OpenRunde-Medium": require("../assets/fonts/OpenRunde-Medium.otf"),
    "OpenRunde-Semibold": require("../assets/fonts/OpenRunde-Semibold.otf"),
    "OpenRunde-Bold": require("../assets/fonts/OpenRunde-Bold.otf"),
  });

  if (!loaded) {
    return null;
  }

  const backgroundColor = isDark ? "#111318" : "#F2F2F7";
  const foregroundColor = isDark ? "#F5F5F5" : "#111318";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <View style={{ flex: 1, backgroundColor }}>
          <Stack
            screenOptions={{
              headerTitleAlign: "center",
              headerTransparent: true,
              headerBlurEffect: isLiquidGlass
                ? undefined
                : isDark
                  ? "dark"
                  : "light",
              headerTintColor: foregroundColor,
              headerTitleStyle: { fontWeight: "600" },
              headerStyle: {
                backgroundColor: Platform.select({
                  ios: undefined,
                  android: backgroundColor,
                }),
              },
              headerBackButtonDisplayMode: "generic",
              gestureEnabled: true,
              gestureDirection: "horizontal",
              fullScreenGestureEnabled: isLiquidGlass ? false : true,
              freezeOnBlur: true,
              contentStyle: { backgroundColor },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="chart" />
            <Stack.Screen name="laminar" />
            <Stack.Screen name="laminar-demo/[demo]" />
          </Stack>
        </View>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
