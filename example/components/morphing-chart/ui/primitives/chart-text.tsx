import React from "react";
import { Text, type TextProps } from "react-native";

// keep the chart type at its drawn size so rows line up with the plot
export function ChartText(props: TextProps) {
  return <Text allowFontScaling={false} {...props} />;
}
