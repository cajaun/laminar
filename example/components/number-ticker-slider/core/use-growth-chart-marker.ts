import { Gesture } from "react-native-gesture-handler";
import {
  clamp,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { getGrowthY } from "./growth-curve";

export const STEM_WIDTH = 11;
// place the marker just before the ten year line
const INITIAL_MARKER_PROGRESS = 0.317;
const PRESSED_MARKER_SCALE = 1.2;

export function useGrowthChartMarker(width: number, height: number) {
  const markerProgress = useSharedValue(INITIAL_MARKER_PROGRESS);
  const gestureStartProgress = useSharedValue(INITIAL_MARKER_PROGRESS);
  const markerScale = useSharedValue(1);
  const markerPoint = useDerivedValue(() => {
    const progress = markerProgress.get();

    return { x: progress * width, y: getGrowthY(progress, height) };
  });
  const upperStemStyle = useAnimatedStyle(() => ({
    left: markerPoint.get().x - STEM_WIDTH / 2,
    height: markerPoint.get().y,
  }));
  const lowerStemStyle = useAnimatedStyle(() => ({
    left: markerPoint.get().x - STEM_WIDTH / 2,
    top: markerPoint.get().y,
    height: height - markerPoint.get().y,
  }));
  const markerStyle = useAnimatedStyle(() => ({
    left: markerPoint.get().x - 24,
    top: markerPoint.get().y - 24,
    transform: [{ scale: markerScale.get() }],
  }));
  const chartGesture = Gesture.Pan()
    .hitSlop(16)
    .onBegin(() => {
      gestureStartProgress.set(markerProgress.get());
      markerScale.set(withSpring(PRESSED_MARKER_SCALE));
    })
    .onUpdate((event) => {
      const horizontalDelta = event.translationX / width;
      const verticalDelta = -event.translationY / height;
      const delta =
        Math.abs(verticalDelta) > Math.abs(horizontalDelta)
          ? verticalDelta
          : horizontalDelta;

      markerProgress.set(clamp(gestureStartProgress.get() + delta, 0.04, 0.96));
    })
    .onFinalize(() => {
      markerScale.set(withSpring(1));
    });

  return {
    chartGesture,
    lowerStemStyle,
    markerStyle,
    upperStemStyle,
  };
}
