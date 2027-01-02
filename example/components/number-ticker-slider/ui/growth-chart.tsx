import React from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { createGrowthLine } from "../core/growth-curve";
import { STEM_WIDTH, useGrowthChartMarker } from "../core/use-growth-chart-marker";

const MARKER_COLOR = "#7391F8";

export const GrowthChart = React.memo(function GrowthChart({
  width,
  height,
  axisColor,
  isDark,
}: {
  readonly width: number;
  readonly height: number;
  readonly axisColor: string;
  readonly isDark: boolean;
}) {
  const line = React.useMemo(
    () => createGrowthLine(width, height),
    [height, width],
  );
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  const {
    chartGesture,
    lowerStemStyle,
    markerStyle,
    upperStemStyle,
  } = useGrowthChartMarker(width, height);

  return (
    <View style={{ width, height: height + 41 }}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <SvgLinearGradient id="projectionArea" x1="0" y1="0" x2="1" y2="0">
            <Stop
              offset="0"
              stopColor={isDark ? "#B9D6FC" : "#D1E7FD"}
              stopOpacity={isDark ? 0.2 : 1}
            />
            <Stop
              offset="1"
              stopColor={isDark ? "#A5A4F7" : "#EAEAFD"}
              stopOpacity={isDark ? 0.2 : 1}
            />
          </SvgLinearGradient>
          <SvgLinearGradient id="projectionLine" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={isDark ? "#C0D3F9" : "#3C88F7"} />
            <Stop offset="1" stopColor={isDark ? "#9896F8" : "#9695F8"} />
          </SvgLinearGradient>
        </Defs>
        <Path d={area} fill="url(#projectionArea)" />
        {Array.from({ length: 7 }, (_, index) => {
          const x = (width * index) / 6;
          return (
            <Path
              key={index}
              d={`M ${x} 0 L ${x} ${height}`}
              stroke={isDark ? "#FFFFFF" : "#000000"}
              strokeOpacity={isDark ? 0.14 : 0.11}
              strokeDasharray="2.5 2.5"
              strokeWidth={1}
            />
          );
        })}
        <Path
          d={line}
          fill="none"
          stroke="url(#projectionLine)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Animated.View
        style={[
          {
            position: "absolute",
            top: 0,
            width: STEM_WIDTH,
            overflow: "hidden",
          },
          upperStemStyle,
        ]}
      >
        <LinearGradient
          colors={
            isDark
              ? ["rgba(119, 132, 255, 0.01)", "rgba(119, 132, 255, 0.08)"]
              : ["rgba(115, 145, 248, 0.02)", "rgba(115, 145, 248, 0.2)"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
      <Animated.View
        style={[
          {
            position: "absolute",
            width: STEM_WIDTH,
            backgroundColor: MARKER_COLOR,
            opacity: 0.29,
          },
          lowerStemStyle,
        ]}
      />
      <GestureDetector gesture={chartGesture}>
        <Animated.View
          style={[
            {
              position: "absolute",
              width: 48,
              height: 48,
              alignItems: "center",
              justifyContent: "center",
            },
            markerStyle,
          ]}
        >
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: isDark ? "#29283F" : "white",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#4C4C65",
              shadowOpacity: 0.14,
              shadowRadius: 5,
              shadowOffset: { width: 0, height: 2 },
              elevation: 4,
            }}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: MARKER_COLOR,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Svg width={12} height={9} viewBox="0 0 12 9">
                <Path
                  d="M4 1.5 1.2 4.5 4 7.5ZM8 1.5 10.8 4.5 8 7.5Z"
                  fill="white"
                  stroke="white"
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
      <View
        style={{
          position: "absolute",
          top: height + 20,
          left: 0,
          right: 0,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text style={chartAxisText(axisColor)}>Today</Text>
        <Text style={chartAxisText(axisColor)}>30Y</Text>
      </View>
    </View>
  );
});

const chartAxisText = (color: string) =>
  ({
    color,
    fontFamily: "OpenRunde-Semibold",
    fontSize: 15,
    lineHeight: 21,
  }) as const;
