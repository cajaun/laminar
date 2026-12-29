import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

type Params = {
  readonly enabled: boolean;
  readonly driveToWidth: (toValue: number) => number;
  readonly measurementKey: string;
  // identify the visible leading element that adds to the measured value
  readonly leadingId?: string;
  readonly leadingGap?: number;
};

const WIDTH_CACHE_LIMIT = 64;

// update the shared width when content lays out
export const useInlineAutoWidth = (params: Params) => {
  const { enabled, driveToWidth, measurementKey, leadingId, leadingGap = 0 } =
    params;
  const widthValue = useSharedValue(0);
  const hasBootstrappedWidth = useSharedValue(false);
  const appliedWidthRef = useRef<number | null>(null);
  const bootstrappedRef = useRef(false);
  const widthCacheRef = useRef(new Map<string, number>());
  const leadingWidthRef = useRef<{ id: string; width: number } | null>(null);
  const activeRef = useRef(params);

  const applyWidth = useCallback(() => {
    const active = activeRef.current;
    const contentWidth = widthCacheRef.current.get(active.measurementKey);
    if (!active.enabled || contentWidth === undefined) return;

    let nextWidth = contentWidth;
    if (active.leadingId !== undefined) {
      // wait for the leading element so the first width covers both parts
      if (leadingWidthRef.current?.id !== active.leadingId) return;
      nextWidth = Math.ceil(
        contentWidth +
          leadingWidthRef.current.width +
          (active.leadingGap ?? 0)
      );
    }

    if (appliedWidthRef.current === nextWidth) return;
    appliedWidthRef.current = nextWidth;

    if (!bootstrappedRef.current) {
      bootstrappedRef.current = true;
      widthValue.value = nextWidth;
      hasBootstrappedWidth.value = true;
      return;
    }

    // restart the animation from its current width
    widthValue.value = active.driveToWidth(nextWidth);
  }, [hasBootstrappedWidth, widthValue]);

  const captureLayout = useCallback(
    (event: LayoutChangeEvent) => {
      // accept measurements only from the active probe
      if (
        !activeRef.current.enabled ||
        activeRef.current.measurementKey !== measurementKey
      ) {
        return;
      }

      const cache = widthCacheRef.current;

      // keep the newest measurement for each key
      cache.delete(measurementKey);
      if (cache.size >= WIDTH_CACHE_LIMIT) {
        cache.delete(cache.keys().next().value as string);
      }
      cache.set(
        measurementKey,
        Math.max(0, Math.ceil(event.nativeEvent.layout.width))
      );

      // update the shell from the probe without another react render
      applyWidth();
    },
    [applyWidth, measurementKey]
  );

  const captureLeadingLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (leadingId === undefined) return;

      leadingWidthRef.current = {
        id: leadingId,
        width: event.nativeEvent.layout.width,
      };
      applyWidth();
    },
    [applyWidth, leadingId]
  );

  const cachedWidth = widthCacheRef.current.get(measurementKey);

  useLayoutEffect(() => {
    activeRef.current = {
      enabled,
      driveToWidth,
      measurementKey,
      leadingId,
      leadingGap,
    };

    // promote cached widths so frequent values survive eviction
    const cache = widthCacheRef.current;
    const width = cache.get(measurementKey);
    if (enabled && width !== undefined) {
      cache.delete(measurementKey);
      cache.set(measurementKey, width);
    }

    applyWidth();
  }, [
    applyWidth,
    driveToWidth,
    enabled,
    leadingGap,
    leadingId,
    measurementKey,
  ]);

  // reanimated cancels animations when effects detach so drive them again later
  useEffect(
    () => () => {
      appliedWidthRef.current = null;
    },
    []
  );

  const animatedWidthStyle = useAnimatedStyle(
    () =>
      enabled && hasBootstrappedWidth.value
        ? {
            width: widthValue.value,
          }
        : {},
    [enabled, hasBootstrappedWidth, widthValue]
  );

  return {
    captureLayout,
    captureLeadingLayout,
    animatedWidthStyle,
    shouldMeasure: enabled && cachedWidth === undefined,
  };
};
