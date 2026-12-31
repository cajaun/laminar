import {
  Easing,
  LinearTransition,
  type EntryExitAnimationFunction,
  type WithTimingConfig,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type {
  MotionRecipe,
  MorphAnimationPreset,
  MorphAnimationPresetName,
} from "../types";

// use the same curve family for layout and glyph motion
const DEFAULT_CURVE = [0.19, 1, 0.22, 1] as const;
const TICKER_CURVE = [0.33, 1, 0.68, 1] as const;

export const MOTION_PRESETS: Record<
  MorphAnimationPresetName,
  MorphAnimationPreset
> = {
  default: {
    duration: 0.38,
    ease: DEFAULT_CURVE,
  },
  smooth: {
    type: "spring",
    duration: 0.4,
    bounce: 0,
  },
  snappy: {
    type: "spring",
    duration: 0.35,
    bounce: 0.15,
  },
  bouncy: {
    type: "spring",
    duration: 0.5,
    bounce: 0.3,
  },
  step: {
    type: "settle",
    duration: 0.175,
  },
  ticker: {
    duration: 0.3,
    ease: TICKER_CURVE,
  },
} as const;

// a critically damped spring covers 99 percent of its travel at this phase
const SETTLED_PHASE = 6.64;

// find the spring that settles within the requested duration
const getSettleSpring = (durationMs: number) => {
  const frequency = (SETTLED_PHASE * 1000) / Math.max(1, durationMs);

  return {
    mass: 1,
    stiffness: frequency ** 2,
    damping: 2 * frequency,
  };
};

// convert public durations from seconds to milliseconds
const toMilliseconds = (seconds: number) => Math.round(seconds * 1000);

const toDampingRatio = (bounce: number) =>
  Math.max(0.55, Math.min(1, 1 - bounce));

// use the same opacity rules for spring and timing presets
const createOpacityTransition = (
  fromOpacity: number,
  toOpacity: number,
  durationMs: number,
  easing: NonNullable<WithTimingConfig["easing"]>
): EntryExitAnimationFunction => {
  return () => {
    "worklet";

    return {
      initialValues: {
        opacity: fromOpacity,
      },
      animations: {
        opacity: withTiming(toOpacity, {
          duration: durationMs,
          easing,
        }),
      },
    };
  };
};

const createTimingDriver =
  (durationMs: number, easing: NonNullable<WithTimingConfig["easing"]>) =>
  (toValue: number) => {
    "worklet";

    return withTiming(toValue, { duration: durationMs, easing });
  };

const RECIPE_CACHE_LIMIT = 32;
const recipeCache = new Map<string, MotionRecipe>();

// share immutable recipes between every instance with the same motion
export const resolveMotionRecipe = (
  presetName: MorphAnimationPresetName = "default",
  durationOverride?: number,
  clampSpring = false
): MotionRecipe => {
  const cacheKey = `${presetName}:${durationOverride ?? ""}:${clampSpring}`;
  const cached = recipeCache.get(cacheKey);
  if (cached !== undefined) return cached;

  // drop every recipe when callers keep sending new durations
  if (recipeCache.size >= RECIPE_CACHE_LIMIT) recipeCache.clear();

  const recipe = createMotionRecipe(presetName, durationOverride, clampSpring);
  recipeCache.set(cacheKey, recipe);
  return recipe;
};

// create motion builders for each rendering variant
const createMotionRecipe = (
  presetName: MorphAnimationPresetName,
  durationOverride: number | undefined,
  clampSpring: boolean
): MotionRecipe => {
  const preset = MOTION_PRESETS[presetName];
  const durationMs = durationOverride ?? toMilliseconds(preset.duration);

  if ("type" in preset && preset.type === "settle") {
    const spring = getSettleSpring(durationMs);
    const easing = Easing.bezier(...DEFAULT_CURVE);
    const drive = (toValue: number) => {
      "worklet";

      return withSpring(toValue, { ...spring, overshootClamping: true });
    };

    return {
      durationMs,
      easing,
      layoutTransition: LinearTransition.springify()
        .mass(spring.mass)
        .stiffness(spring.stiffness)
        .damping(spring.damping),
      enterTransition: createOpacityTransition(0, 1, durationMs, easing),
      exitTransition: createOpacityTransition(1, 0, durationMs, easing),
      driveNumber: drive,
      driveLayout: drive,
    };
  }

  if ("type" in preset && preset.type === "spring") {
    const dampingRatio = toDampingRatio(preset.bounce);
    const driveDampingRatio = clampSpring ? 1 : dampingRatio;
    const driveOvershootClamping = clampSpring || preset.bounce === 0;
    const easing = Easing.bezier(...DEFAULT_CURVE);

    return {
      durationMs,
      easing,
      // use timing so width changes and reflow stay predictable
      layoutTransition: LinearTransition.duration(durationMs).easing(
        easing.factory()
      ),
      enterTransition: createOpacityTransition(0, 1, durationMs, easing),
      exitTransition: createOpacityTransition(1, 0, durationMs, easing),
      driveNumber: (toValue) => {
        "worklet";

        return withSpring(toValue, {
          duration: durationMs,
          dampingRatio: driveDampingRatio,
          overshootClamping: driveOvershootClamping,
        });
      },
      driveLayout: createTimingDriver(durationMs, easing),
    };
  }

  const timingPreset = preset as Extract<
    MorphAnimationPreset,
    { ease: readonly [number, number, number, number] }
  >;
  const [x1, y1, x2, y2] = timingPreset.ease;
  const easing = Easing.bezier(x1, y1, x2, y2);

  return {
    durationMs,
    easing,
    layoutTransition: LinearTransition.duration(durationMs).easing(
      easing.factory()
    ),
    enterTransition: createOpacityTransition(0, 1, durationMs, easing),
    exitTransition: createOpacityTransition(1, 0, durationMs, easing),
    driveNumber: createTimingDriver(durationMs, easing),
    driveLayout: createTimingDriver(durationMs, easing),
  };
};
