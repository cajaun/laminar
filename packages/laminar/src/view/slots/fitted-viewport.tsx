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
  const hasInitializedRef = useRef(false);
  const drivenWidthRef = useRef<number | undefined>(undefined);
  const [availableWidth, setAvailableWidth] = useState(0);
  const captureAvailableWidth = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.max(0, event.nativeEvent.layout.width);

    // ignore subpixel changes so layout rounding cannot restart the fit
    setAvailableWidth((currentWidth) =>
      Math.abs(currentWidth - nextWidth) < 1 ? currentWidth : nextWidth
    );
  }, []);

  useLayoutEffect(() => {
    if (
      targetWidth === undefined ||
      availableWidth <= 0 ||
      drivenWidthRef.current === targetWidth
    ) {
      return;
    }

    drivenWidthRef.current = targetWidth;
    animatedWidth.value = hasInitializedRef.current
      ? withTiming(targetWidth, {
          duration: motionRecipe.durationMs,
          easing: motionRecipe.easing,
        })
      : targetWidth;
    hasInitializedRef.current = true;
  }, [
    animatedWidth,
    availableWidth,
    motionRecipe.durationMs,
    motionRecipe.easing,
    targetWidth,
  ]);

  // reanimated cancels animations when effects detach so drive them again later
  useEffect(
    () => () => {
      drivenWidthRef.current = undefined;
    },
    []
  );

  // derive scale and visibility from one width so they change on one frame
  const fitStyle = useAnimatedStyle(() => {
    const width = animatedWidth.value;
    const scale =
      availableWidth > 0 && width > 0 ? Math.min(1, availableWidth / width) : 1;
    const freeWidth = (width - width * scale) / 2;
    const translateX =
      align === "left" ? -freeWidth : align === "right" ? freeWidth : 0;

    return {
      width,
      opacity: width > 0 ? 1 : 0,
      transform: [{ translateX }, { scale }],
    };
  }, [align, animatedWidth, availableWidth]);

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
