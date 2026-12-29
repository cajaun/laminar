import React, { type ReactNode } from "react";
import type { LayoutChangeEvent } from "react-native";
import Animated, {
  type EntryExitAnimationFunction,
} from "react-native-reanimated";

type LeadingElementProps = {
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap: number;
  readonly enterTransition?: EntryExitAnimationFunction;
  readonly elementEnterTransition?: EntryExitAnimationFunction;
  readonly exitTransition?: EntryExitAnimationFunction;
  readonly elementExitTransition?: EntryExitAnimationFunction;
  // report the visible width so callers never mount a second copy to measure
  readonly onLayout?: (event: LayoutChangeEvent) => void;
};

// keep leading content beside the value so it can use separate transitions
export const LeadingElement = React.memo(function LeadingElement({
  leading,
  leadingKey,
  leadingGap,
  enterTransition,
  elementEnterTransition,
  exitTransition,
  elementExitTransition,
  onLayout,
}: LeadingElementProps) {
  if (!leading) {
    return null;
  }

  return (
    <Animated.View
      key={`leading:${String(leadingKey ?? "default")}`}
      entering={elementEnterTransition ?? enterTransition}
      exiting={elementExitTransition ?? exitTransition}
      onLayout={onLayout}
      style={[
        { alignItems: "center", justifyContent: "center" },
        leadingGap > 0 ? { marginRight: leadingGap } : undefined,
      ]}
    >
      {leading}
    </Animated.View>
  );
});

LeadingElement.displayName = "LeadingElement";
