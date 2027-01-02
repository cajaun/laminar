import React from "react";
import {
  Canvas,
  Circle as SkiaCircle,
  Group,
  LinearGradient,
  Path,
  type SkPath,
  usePathValue,
  vec,
} from "@shopify/react-native-skia";
import {
  cancelAnimation,
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { CHART_HEIGHT, CROSSHAIR_RADIUS } from "@/components/morphing-chart/core/model/geometry";
import { Cursor } from "@/components/morphing-chart/core/components/cursor";
import { writeFutureClipPath } from "@/components/morphing-chart/core/rendering/path-writers";
import {
  CHART_COLOR,
  FUTURE_LINE_COLOR,
  LIVE_DOT_DELAY,
  LIVE_DOT_DURATION,
  LIVE_PULSE_DURATION,
  LIVE_PULSE_REST,
} from "@/components/morphing-chart/core/model/chart-config";

const LIVE_PULSE_END_RADIUS = 20;
const LIVE_PULSE_OPACITY = 0.32;
// begin the first pulse outside the dot so it shows as soon as the dot lands
const LIVE_PULSE_FIRST_PROGRESS = 0.28;

function withAlpha(color: string, alpha: number) {
  if (!color.startsWith("#")) return color;

  const hex = color.slice(1);
  const normalized = hex.length === 3
    ? hex.split("").map((channel) => `${channel}${channel}`).join("")
    : hex;

  if (normalized.length !== 6) return color;

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export type ChartCanvasProps = {
  animatedGraphWidth: SharedValue<number>;
  chartWidth: number;
  cursorScale: SharedValue<number>;
  cursorX: SharedValue<number>;
  cursorY: SharedValue<number>;
  fadeProgress: SharedValue<number>;
  fillBottomColor?: string;
  fillTopColor?: string;
  futureLineColor?: string;
  hasEndpoint: SharedValue<boolean>;
  lineColor?: string;
  animatedFillPath: SharedValue<SkPath>;
  animatedLinePath: SharedValue<SkPath>;
  showFill?: boolean;
};

// draw chart paths and cursor markers on the skia canvas
function ChartCanvasComponent({
  animatedGraphWidth,
  chartWidth,
  cursorScale,
  cursorX,
  cursorY,
  fadeProgress,
  fillBottomColor = CHART_COLOR,
  fillTopColor = CHART_COLOR,
  futureLineColor = FUTURE_LINE_COLOR,
  hasEndpoint,
  lineColor = CHART_COLOR,
  animatedFillPath,
  animatedLinePath,
  showFill = false,
}: ChartCanvasProps) {
  const futureClipPath = usePathValue((path) => {
    "worklet";

    writeFutureClipPath(
      path,
      cursorX.value,
      animatedGraphWidth.value,
      chartWidth,
    );
  });
  const animatedFutureLineColor = useDerivedValue(() =>
    // blend without gamma so the fade keeps its easing
    interpolateColor(
      fadeProgress.value,
      [0, 1],
      [lineColor, futureLineColor],
      "RGB",
      { gamma: 1 },
    ),
  );
  const endpointScale = useSharedValue(hasEndpoint.value ? 1 : 0);
  const animatedEndpointRadius = useDerivedValue(
    () => CROSSHAIR_RADIUS * endpointScale.value,
  );
  const pulse = useSharedValue(1);
  const pulseRadius = useDerivedValue(
    () =>
      endpointScale.value *
      (CROSSHAIR_RADIUS +
        (LIVE_PULSE_END_RADIUS - CROSSHAIR_RADIUS) * pulse.value),
  );
  const pulseOpacity = useDerivedValue(
    () => LIVE_PULSE_OPACITY * (1 - pulse.value) * (1 - fadeProgress.value),
  );

  useAnimatedReaction(
    () => hasEndpoint.value,
    (isVisible, wasVisible) => {
      if (isVisible === wasVisible) return;

      cancelAnimation(pulse);
      pulse.value = 1;

      if (!isVisible) {
        endpointScale.value = 0;
        return;
      }

      const delay = wasVisible === null ? 0 : LIVE_DOT_DELAY;
      endpointScale.value = withDelay(
        delay,
        withTiming(1, { duration: LIVE_DOT_DURATION }),
      );
      pulse.value = withDelay(
        delay,
        withSequence(
          withTiming(LIVE_PULSE_FIRST_PROGRESS, { duration: 0 }),
          withTiming(1, {
            duration: LIVE_PULSE_DURATION * (1 - LIVE_PULSE_FIRST_PROGRESS),
            easing: Easing.linear,
          }),
          withRepeat(
            withSequence(
              withDelay(LIVE_PULSE_REST, withTiming(0, { duration: 0 })),
              withTiming(1, {
                duration: LIVE_PULSE_DURATION,
                easing: Easing.linear,
              }),
            ),
            -1,
          ),
        ),
      );
    },
  );
  const animatedEndpointCenter = useDerivedValue(() => {
    // place the marker at the rendered path endpoint
    const endpoint = animatedLinePath.value.getLastPt();

    return {
      x: endpoint.x,
      y: endpoint.y,
    };
  });

  return (
    <Canvas style={{ width: chartWidth, height: CHART_HEIGHT }}>
      {showFill ? (
        <>
          <Path path={animatedFillPath}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(0, CHART_HEIGHT)}
              colors={[
                withAlpha(fillTopColor, 0.16),
                withAlpha(fillBottomColor, 0),
              ]}
            />
          </Path>
          <Group clip={futureClipPath} opacity={fadeProgress}>
            <Path path={animatedFillPath}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, CHART_HEIGHT)}
                colors={[
                  withAlpha(futureLineColor, 0.16),
                  withAlpha(futureLineColor, 0),
                ]}
              />
            </Path>
          </Group>
        </>
      ) : null}
      <Group clip={futureClipPath} invertClip>
        <Path
          path={animatedLinePath}
          style="stroke"
          color={lineColor}
          strokeCap="round"
          strokeJoin="round"
          strokeWidth={4}
        />
      </Group>
      <Group clip={futureClipPath}>
        <Path
          path={animatedLinePath}
          style="stroke"
          color={animatedFutureLineColor}
          strokeCap="round"
          strokeJoin="round"
          strokeWidth={4}
        />
      </Group>
      <SkiaCircle
        c={animatedEndpointCenter}
        r={pulseRadius}
        color={lineColor}
        opacity={pulseOpacity}
      />
      {/* align marker layers with line color transitions */}
      <Group clip={futureClipPath} invertClip>
        <SkiaCircle
          c={animatedEndpointCenter}
          r={animatedEndpointRadius}
          color={lineColor}
        />
      </Group>
      <Group clip={futureClipPath}>
        <SkiaCircle
          c={animatedEndpointCenter}
          r={animatedEndpointRadius}
          color={animatedFutureLineColor}
        />
      </Group>
      <Cursor
        cursorX={cursorX}
        cursorY={cursorY}
        scale={cursorScale}
        fadeProgress={fadeProgress}
      />
    </Canvas>
  );
}

export const ChartCanvas = React.memo(ChartCanvasComponent);
