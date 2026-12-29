import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { useSharedValue } from "react-native-reanimated";
import {
  createLeadingEnterTransition,
  createLeadingExitTransition,
} from "../motion/entry-exit-builders";
import type { MotionRecipe } from "../types";
import { useCommitted } from "./use-committed";

type UseLeadingAnimationParams = {
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap: number;
  readonly motionRecipe: MotionRecipe;
};

type LeadingIdentity = {
  readonly hasLeading: boolean;
  readonly leadingKey?: string | number;
};

// coordinate leading presence and replacement motion
export const useLeadingAnimation = ({
  leading,
  leadingKey,
  leadingGap,
  motionRecipe,
}: UseLeadingAnimationParams) => {
  const hasLeading = Boolean(leading);
  let isLeadingSwap = false;
  let isLeadingChange = false;

  useCommitted<LeadingIdentity>((committed) => {
    const keyChanged =
      committed !== undefined && hasLeading && committed.leadingKey !== leadingKey;

    isLeadingSwap = keyChanged && committed.hasLeading;
    isLeadingChange =
      keyChanged ||
      (committed !== undefined && committed.hasLeading !== hasLeading);

    // keep one identity until presence or the key changes
    return committed !== undefined && !isLeadingChange
      ? committed
      : { hasLeading, leadingKey };
  });
  const leadingSwapProgress = useSharedValue(0);

  // update the worklet flag after react commits
  useLayoutEffect(() => {
    leadingSwapProgress.value = isLeadingSwap ? 1 : 0;
  }, [isLeadingSwap, leadingSwapProgress]);

  const elementEnterTransition = useMemo(
    () =>
      createLeadingEnterTransition({
        durationMs: motionRecipe.durationMs,
        easing: motionRecipe.easing,
      }),
    [motionRecipe.durationMs, motionRecipe.easing]
  );
  const elementExitTransition = useMemo(
    () =>
      createLeadingExitTransition({
        durationMs: motionRecipe.durationMs,
        easing: motionRecipe.easing,
        leadingGap,
        scale: leadingSwapProgress,
      }),
    [
      leadingGap,
      leadingSwapProgress,
      motionRecipe.durationMs,
      motionRecipe.easing,
    ]
  );

  return {
    elementEnterTransition,
    elementExitTransition,
    isLeadingChange,
    isLeadingSwap,
  };
};
