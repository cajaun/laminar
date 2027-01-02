import React from "react";
import { type LayoutChangeEvent, TextInput, View } from "react-native";
import Animated, {
  type SharedValue,
  createAnimatedComponent,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import { CURSOR_LABEL_HEIGHT } from "@/components/morphing-chart/core/model/geometry";
import { useMorphingChartTheme } from "@/components/morphing-chart/ui/morphing-chart-theme";
import { ChartText } from "@/components/morphing-chart/ui/primitives/chart-text";

const LABEL_PADDING = 10;
const EDGE_INSET = 10;

const AnimatedTextInput = createAnimatedComponent(TextInput);

const labelTextStyle = {
  fontFamily: "OpenRunde-Medium",
  fontSize: 13,
  lineHeight: 17,
};

// labels with the same letters share the width of their widest digits
const getLabelShape = (label: string) => label.replace(/\d/g, "0");

type CursorLabelProps = {
  chartWidth: number;
  cursorIndexShared: SharedValue<number>;
  cursorLabels: readonly string[];
  cursorX: SharedValue<number>;
  fadeProgress: SharedValue<number>;
};

// size the label on the ui thread because a text input keeps its first width
export const CursorLabel = React.memo(function CursorLabel({
  chartWidth,
  cursorIndexShared,
  cursorLabels,
  cursorX,
  fadeProgress,
}: CursorLabelProps) {
  const theme = useMorphingChartTheme();
  const [shapeWidths, setShapeWidths] = React.useState<
    Readonly<Record<string, number>>
  >({});
  const shapes = React.useMemo(
    () => Array.from(new Set(cursorLabels.map(getLabelShape))),
    [cursorLabels],
  );
  const labelWidths = React.useMemo(
    () =>
      cursorLabels.map(
        (label) =>
          Math.ceil(shapeWidths[getLabelShape(label)] ?? 0) + LABEL_PADDING * 2,
      ),
    [cursorLabels, shapeWidths],
  );
  const captureWidth = React.useCallback((shape: string, width: number) => {
    setShapeWidths((current) =>
      current[shape] === width ? current : { ...current, [shape]: width },
    );
  }, []);

  const animatedProps = useAnimatedProps<{ text: string }>(() => {
    const index = Math.round(cursorIndexShared.value);

    return { text: cursorLabels[index] ?? "" };
  }, [cursorLabels]);
  const positionStyle = useAnimatedStyle(() => {
    const index = Math.round(cursorIndexShared.value);
    const width = labelWidths[index] ?? 0;
    const maxLeft = Math.max(EDGE_INSET, chartWidth - EDGE_INSET - width);

    return {
      width,
      opacity: fadeProgress.value,
      left: Math.max(EDGE_INSET, Math.min(maxLeft, cursorX.value - width / 2)),
    };
  }, [chartWidth, labelWidths]);

  return (
    <>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={{ position: "absolute", opacity: 0, alignItems: "flex-start" }}
      >
        {shapes.map((shape) => (
          <ChartText
            key={shape}
            onLayout={(event: LayoutChangeEvent) =>
              captureWidth(shape, event.nativeEvent.layout.width)
            }
            style={labelTextStyle}
          >
            {shape}
          </ChartText>
        ))}
      </View>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 0,
            height: CURSOR_LABEL_HEIGHT,
            justifyContent: "center",
            borderRadius: CURSOR_LABEL_HEIGHT / 2,
            backgroundColor: theme.cursorSurface,
          },
          positionStyle,
        ]}
      >
        <AnimatedTextInput
          accessibilityElementsHidden
          allowFontScaling={false}
          caretHidden
          editable={false}
          pointerEvents="none"
          style={[
            labelTextStyle,
            { padding: 0, color: theme.secondary, textAlign: "center" },
          ]}
          animatedProps={
            animatedProps as unknown as React.ComponentProps<
              typeof AnimatedTextInput
            >["animatedProps"]
          }
        />
      </Animated.View>
    </>
  );
});
