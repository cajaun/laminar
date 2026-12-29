import React, { useMemo } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import type { BaseAnimationBuilder } from "react-native-reanimated";
import { useCommitted } from "../hooks/use-committed";
import type { LaminarAlign } from "../types";
import { contentAlignStyles, rowAlignStyles } from "./row-styles";

const shellStyle = {
  position: "relative",
  alignSelf: "flex-start",
} as const;

const viewportStyle = {
  alignSelf: "flex-start",
} as const;

const measuredContentStyle: ViewStyle = {
  position: "absolute",
  left: 0,
  top: 0,
  opacity: 0,
  alignSelf: "flex-start",
  flexShrink: 0,
};

const clippedViewportStyle: ViewStyle = {
  overflow: "hidden",
};

const unclippedViewportStyle: ViewStyle = {
  overflow: "visible",
};

const fullWidthViewportStyle: ViewStyle = {
  width: "100%",
};

type MorphViewportProps = {
  readonly autoSize: boolean;
  readonly clipToBounds: boolean;
  readonly align: LaminarAlign;
  readonly containerStyle?: StyleProp<ViewStyle>;
  readonly animatedWidthStyle?: React.ComponentProps<typeof Animated.View>["style"];
  // use content layout to size aligned values
  readonly autoSizeLayoutTransition?: BaseAnimationBuilder;
  readonly layoutTransitionKey?: string | number;
  readonly animateLayoutOnRendererChange?: boolean;
  readonly fillWidth?: boolean;
  readonly measurement?: React.ReactNode;
  // speak one value instead of every animated glyph
  readonly accessibilityLabel?: string;
  readonly children: React.ReactNode;
};

// measure hidden content outside the visible viewport
export const MorphViewport = React.memo(
  ({
    autoSize,
    clipToBounds,
    align,
    containerStyle,
    animatedWidthStyle,
    autoSizeLayoutTransition,
    layoutTransitionKey,
    animateLayoutOnRendererChange = false,
    fillWidth = false,
    measurement,
    accessibilityLabel,
    children,
  }: MorphViewportProps) => {
    let shouldAnimateAutoSizeLayout = false;
    useCommitted<{ readonly layoutTransitionKey?: string | number }>(
      (committed) => {
        const rendererChanged =
          committed?.layoutTransitionKey !== layoutTransitionKey;
        // keep renderer handoffs from animating the shell when glyph metrics change
        shouldAnimateAutoSizeLayout =
          autoSizeLayoutTransition !== undefined &&
          committed !== undefined &&
          (!rendererChanged || animateLayoutOnRendererChange);

        return committed !== undefined && !rendererChanged
          ? committed
          : { layoutTransitionKey };
      }
    );
    // leave a fixed shell bare so native flattens it and glyphs move with the page
    // accessibility props would create a view that jumps when the text recenters
    const canGroup = autoSize || fillWidth;
    const accessibilityProps = canGroup && accessibilityLabel
      ? ({
          accessible: true,
          accessibilityLabel,
          accessibilityRole: "text",
        } as const)
      : undefined;
    const contentAccessibilityProps = canGroup && accessibilityLabel
      ? ({
          accessibilityElementsHidden: true,
          importantForAccessibility: "no-hide-descendants",
        } as const)
      : undefined;
    // align the shell and viewport with the same setting
    const resolvedViewportStyle = useMemo(
      () => [
        viewportStyle,
        contentAlignStyles[align],
        clipToBounds ? clippedViewportStyle : unclippedViewportStyle,
      ],
      [align, clipToBounds]
    );
    const measurementView = (autoSize || fillWidth) && measurement ? (
      <View
        accessibilityElementsHidden
        collapsable={false}
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={measuredContentStyle}
      >
        {measurement}
      </View>
    ) : null;

    // measure content outside the visible viewport
    if (autoSizeLayoutTransition) {
      // animate width and anchor position on the same transition
      return (
        <Animated.View
          {...accessibilityProps}
          layout={
            shouldAnimateAutoSizeLayout
              ? autoSizeLayoutTransition
              : undefined
          }
          style={[
            shellStyle,
            fillWidth ? fullWidthViewportStyle : undefined,
            rowAlignStyles[align],
            containerStyle,
          ]}
        >
          {measurementView}
          <Animated.View
            {...contentAccessibilityProps}
            style={resolvedViewportStyle}
          >
            {children}
          </Animated.View>
        </Animated.View>
      );
    }

    return (
      <View
        {...accessibilityProps}
        style={[
          shellStyle,
          fillWidth ? fullWidthViewportStyle : undefined,
          rowAlignStyles[align],
          containerStyle,
        ]}
      >
        {autoSize ? (
          <>
            {measurementView}
            <Animated.View
              {...contentAccessibilityProps}
              style={[resolvedViewportStyle, animatedWidthStyle]}
            >
              {children}
            </Animated.View>
          </>
        ) : (
          <>
            {measurementView}
            <View
              {...contentAccessibilityProps}
              style={[resolvedViewportStyle, fullWidthViewportStyle]}
            >
              {children}
            </View>
          </>
        )}
      </View>
    );
  }
);

MorphViewport.displayName = "MorphViewport";
