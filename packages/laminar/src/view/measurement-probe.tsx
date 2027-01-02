import React from "react";
import {
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { normalizeDisplayUnit } from "../model/display-units";

const probeRowStyle = { flexDirection: "row", alignSelf: "flex-start" } as const;

type ProbeTextProps = {
  readonly textStyle: StyleProp<TextStyle>;
  readonly className?: string;
};

type ValueProbeProps = ProbeTextProps & {
  readonly units: readonly string[];
  readonly onLayout: (event: LayoutChangeEvent) => void;
};

// measure the whole value with the same units as the visible row
export const ValueProbe = ({
  units,
  onLayout,
  textStyle,
  className,
}: ValueProbeProps) => (
  <View onLayout={onLayout} style={probeRowStyle}>
    {units.map((unit, index) => (
      <Text key={`${unit}-${index}`} style={textStyle} className={className}>
        {normalizeDisplayUnit(unit)}
      </Text>
    ))}
  </View>
);

type GlyphProbeProps = ProbeTextProps & {
  readonly allowFontScaling?: boolean;
  readonly glyphs: readonly string[];
  readonly onGlyphWidth: (glyph: string, width: number) => void;
};

// measure each unknown glyph once
export const GlyphProbe = ({
  allowFontScaling,
  glyphs,
  onGlyphWidth,
  textStyle,
  className,
}: GlyphProbeProps) => (
  <View style={probeRowStyle}>
    {glyphs.map((glyph) => (
      <Text
        key={glyph}
        allowFontScaling={allowFontScaling}
        onLayout={(event) =>
          onGlyphWidth(glyph, event.nativeEvent.layout.width)
        }
        style={textStyle}
        className={className}
      >
        {glyph}
      </Text>
    ))}
  </View>
);
