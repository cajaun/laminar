import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { LaminarAlign, MotionRecipe } from "../../types";
import { contentAlignStyles, rowStyle } from "../row-styles";

const fullWidthStyle = { width: "100%" } as const;

const justifyStyles = {
  left: { flexDirection: "row", justifyContent: "flex-start" },
  center: { flexDirection: "row", justifyContent: "center" },
  right: { flexDirection: "row", justifyContent: "flex-end" },
} as const;

type FittedViewportProps = {
  readonly align: LaminarAlign;
  readonly contentWidth?: number;
  readonly motionRecipe: MotionRecipe;
  readonly measurement?: ReactNode;
  readonly children: ReactNode;
};

// scale a growing row so it stays inside the parent width
export const FittedViewport = React.memo(function FittedViewport({
  align,
  contentWidth: targetWidth,
  motionRecipe,
  measurement,
  children,
}: FittedViewportProps) {
  const animatedWidth = useSharedValue(0);
  // move the visible edges on their own so they ease into the parent bounds
  const visibleWidth = useSharedValue(0);
  const hasInitializedRef = useRef(false);
  const drivenWidthRef = useRef<number | undefined>(undefined);
  const drivenBoundsRef = useRef(0);
  const [availableWidth, setAvailableWidth] = useState(0);
  const captureAvailableWidth = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.max(0, event.nativeEvent.layout.width);

    // ignore subpixel changes so layout rounding cannot restart the fit
    setAvailableWidth((currentWidth) =>
      Math.abs(currentWidth - nextWidth) < 1 ? currentWidth : nextWidth
    );
  }, []);

  useLayoutEffect(() => {
    if (targetWidth === undefined || availableWidth <= 0) {
      return;
    }

    const nextVisibleWidth = Math.min(targetWidth, availableWidth);
    const boundsChanged = drivenBoundsRef.current !== availableWidth;
    drivenBoundsRef.current = availableWidth;

    if (drivenWidthRef.current === targetWidth) {
      // follow a parent resize at once because the content did not change
      if (boundsChanged) visibleWidth.value = nextVisibleWidth;
      return;
    }

    // share one curve so an unscaled row keeps both widths equal
    const drive = (width: number) =>
      hasInitializedRef.current
        ? withTiming(width, {
            duration: motionRecipe.durationMs,
            easing: motionRecipe.easing,
          })
        : width;

    drivenWidthRef.current = targetWidth;
    animatedWidth.value = drive(targetWidth);
    visibleWidth.value = drive(nextVisibleWidth);
    hasInitializedRef.current = true;
  }, [
    animatedWidth,
    availableWidth,
    motionRecipe.durationMs,
    motionRecipe.easing,
    targetWidth,
    visibleWidth,
  ]);

  // reanimated cancels animations when effects detach so drive them again later
  useEffect(
    () => () => {
      drivenWidthRef.current = undefined;
    },
    []
  );

  // scale from the first frame instead of waiting for the row to touch an edge
  const fitStyle = useAnimatedStyle(() => {
    const width = animatedWidth.value;
    const scale = width > 0 ? Math.min(1, visibleWidth.value / width) : 1;
    const freeWidth = (width - width * scale) / 2;
    const translateX =
      align === "left" ? -freeWidth : align === "right" ? freeWidth : 0;

    return {
      width,
      opacity: width > 0 ? 1 : 0,
      transform: [{ translateX }, { scale }],
    };
  }, [align, animatedWidth, visibleWidth]);

  return (
    <View
      onLayout={captureAvailableWidth}
      style={[fullWidthStyle, contentAlignStyles[align]]}
    >
      <View
        collapsable={false}
        style={[fullWidthStyle, justifyStyles[align]]}
      >
        <Animated.View style={[rowStyle, fitStyle]}>{children}</Animated.View>
      </View>
      {measurement}
    </View>
  );
});
