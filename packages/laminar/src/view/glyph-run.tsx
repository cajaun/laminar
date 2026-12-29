import React from "react";
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import type {
  BaseAnimationBuilder,
  EntryExitAnimationFunction,
} from "react-native-reanimated";
import type { GlyphToken, LaminarAlign } from "../types";
import { LeadingElement } from "./leading-element";
import { rowAlignStyles, rowStyle } from "./row-styles";

type TextGlyphProps = {
  readonly value?: string;
  readonly layoutTransition?: BaseAnimationBuilder;
  readonly enterTransition?: EntryExitAnimationFunction;
  readonly exitTransition?: EntryExitAnimationFunction;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// skip glyphs that keep their unit and motion between values
const TextGlyph = React.memo(function TextGlyph({
  value,
  layoutTransition,
  enterTransition,
  exitTransition,
  textStyle,
  className,
}: TextGlyphProps) {
  return (
    <Animated.Text
      layout={layoutTransition}
      entering={enterTransition}
      exiting={exitTransition}
      style={textStyle}
      className={className}
    >
      {value}
    </Animated.Text>
  );
});

// render text and inline elements in one token row
export const GlyphRun = React.memo(
  ({
    glyphs,
    layoutTransition,
    leadingLayoutTransition,
    leadingLayoutGroup = false,
    enterTransition,
    elementEnterTransition,
    exitTransition,
    elementExitTransition,
    leadingGap = 0,
    onLeadingLayout,
    align,
    textStyle,
    className,
  }: Readonly<{
    glyphs: readonly GlyphToken[];
    layoutTransition?: BaseAnimationBuilder;
    leadingLayoutTransition?: BaseAnimationBuilder;
    leadingLayoutGroup?: boolean;
    enterTransition?: EntryExitAnimationFunction;
    elementEnterTransition?: EntryExitAnimationFunction;
    exitTransition?: EntryExitAnimationFunction;
    elementExitTransition?: EntryExitAnimationFunction;
    leadingGap?: number;
    onLeadingLayout?: (event: LayoutChangeEvent) => void;
    align: LaminarAlign;
    textStyle?: StyleProp<TextStyle>;
    className?: string;
  }>) => {
    // keep leading content outside the text row so both parts move together
    const leadingGlyph = glyphs[0]?.kind === "element" ? glyphs[0] : undefined;
    const textGlyphs = leadingGlyph ? glyphs.slice(1) : glyphs;
    const shouldGroupText =
      Boolean(leadingGlyph) || Boolean(leadingLayoutTransition) || leadingLayoutGroup;

    const renderTextGlyph = (glyph: GlyphToken) =>
      glyph.kind === "text" ? (
        <TextGlyph
          key={glyph.id}
          value={glyph.value}
          layoutTransition={layoutTransition}
          enterTransition={enterTransition}
          exitTransition={exitTransition}
          textStyle={textStyle}
          className={className}
        />
      ) : null;

    const textRow = (
      <Animated.View
        key="text-row"
        layout={leadingLayoutTransition}
        style={rowStyle}
      >
        {textGlyphs.map(renderTextGlyph)}
      </Animated.View>
    );

    return (
      <View style={[rowStyle, rowAlignStyles[align]]}>
        <LeadingElement
          leading={leadingGlyph?.element}
          leadingKey={leadingGlyph?.id}
          leadingGap={leadingGap}
          enterTransition={enterTransition}
          elementEnterTransition={elementEnterTransition}
          exitTransition={exitTransition}
          elementExitTransition={elementExitTransition}
          onLayout={onLeadingLayout}
        />
        {shouldGroupText ? textRow : textGlyphs.map(renderTextGlyph)}
      </View>
    );
  }
);

GlyphRun.displayName = "GlyphRun";
