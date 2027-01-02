import React from "react";
import { Circle, Line, Shadow } from "@shopify/react-native-skia";
import {
  type SharedValue,
  useDerivedValue,
} from "react-native-reanimated";
import {
  CHART_HEIGHT,
  CROSSHAIR_RADIUS,
  CURSOR_LABEL_HEIGHT,
} from "@/components/morphing-chart/core/model/geometry";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";

const CURSOR_RING_WIDTH = 2.5;

type CursorProps = {
  cursorX: SharedValue<number>;
  cursorY: SharedValue<number>;
  scale: SharedValue<number>;
  fadeProgress: SharedValue<number>;
};

export function Cursor({ cursorX, cursorY, scale, fadeProgress }: CursorProps) {
  const theme = useMorphingChartTheme();
  const center = useDerivedValue(() => ({
    x: cursorX.value,
    y: cursorY.value,
  }));
  const guideStart = useDerivedValue(() => ({
    x: cursorX.value,
    y: CURSOR_LABEL_HEIGHT,
  }));
  const guideEnd = useDerivedValue(() => ({
    x: cursorX.value,
    y: CHART_HEIGHT,
  }));
  const ringRadius = useDerivedValue(
    () => (CROSSHAIR_RADIUS + CURSOR_RING_WIDTH) * scale.value,
  );
  const dotRadius = useDerivedValue(() => CROSSHAIR_RADIUS * scale.value);

  return (
    <>
      <Line
        p1={guideStart}
        p2={guideEnd}
        color={theme.cursorGuide}
        strokeWidth={2}
        opacity={fadeProgress}
      />
      <Circle
        c={center}
        r={ringRadius}
        color={theme.cursorOuter}
      >
        <Shadow dx={0} dy={0.5} blur={3} color={theme.cursorShadow} />
      </Circle>
      <Circle
        c={center}
        r={dotRadius}
        color={theme.cursorInner}
      />
    </>
  );
}
