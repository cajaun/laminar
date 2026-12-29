import React, { useId } from "react";
import type { ReactNode } from "react";
import type { LayoutChangeEvent, StyleProp, TextStyle } from "react-native";
import { useTextGlyphs } from "../hooks/use-text-glyphs";
import { useLeadingAnimation } from "../hooks/use-leading-animation";
import { useValueTransition } from "../hooks/use-value-transition";
import { useVisibleContent } from "../hooks/use-visible-content";
import type { LaminarAlign, MotionRecipe } from "../types";
import { GlyphRun } from "./glyph-run";

type TextRunProps = {
  readonly value: string;
  readonly motionRecipe: MotionRecipe;
  readonly align: LaminarAlign;
  readonly leading?: ReactNode;
  readonly leadingLayoutGroup?: boolean;
  readonly leadingKey?: string | number;
  readonly leadingGap?: number;
  readonly onLeadingLayout?: (event: LayoutChangeEvent) => void;
  readonly ready?: boolean;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly className?: string;
};

// keep text identity leading transitions and glyph layout in sync
export const TextRun = React.memo(
  ({
    value,
    motionRecipe,
    align,
    leading,
    leadingLayoutGroup = false,
    leadingKey,
    leadingGap = 0,
    onLeadingLayout,
    ready = true,
    textStyle,
    className,
  }: TextRunProps) => {
    // namespace ids to keep repeated strings distinct
    const scopeId = useId();
    const visible = useVisibleContent(
      { value, leading, leadingKey, leadingGap },
      ready
    );
    const {
      elementEnterTransition,
      elementExitTransition,
      isLeadingChange,
      isLeadingSwap,
    } = useLeadingAnimation({
      leading: visible.leading,
      leadingKey: visible.leadingKey,
      leadingGap: visible.leadingGap,
      motionRecipe,
    });
    const glyphs = useTextGlyphs(
      visible.value,
      scopeId,
      visible.leading,
      visible.leadingKey
    );

    const { hasAnimated } = useValueTransition(visible.value, isLeadingChange);

    return (
      <GlyphRun
        glyphs={glyphs}
        layoutTransition={
          hasAnimated ? motionRecipe.layoutTransition : undefined
        }
        leadingLayoutTransition={
          isLeadingChange ? motionRecipe.layoutTransition : undefined
        }
        leadingLayoutGroup={leadingLayoutGroup}
        enterTransition={
          hasAnimated
            ? motionRecipe.enterTransition
            : undefined
        }
        elementEnterTransition={
          isLeadingSwap ? elementEnterTransition : undefined
        }
        exitTransition={motionRecipe.exitTransition}
        elementExitTransition={elementExitTransition}
        onLeadingLayout={onLeadingLayout}
        leadingGap={visible.leadingGap}
        align={align}
        textStyle={textStyle}
        className={className}
      />
    );
  }
);

TextRun.displayName = "TextRun";
