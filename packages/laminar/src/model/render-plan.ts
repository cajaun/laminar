import type { MorphContentVariant, MorphNumberMode, SlotMode } from "../types";

export type LaminarRenderer = "text" | "number" | "ticker" | "slots";

// fixed fills the parent and layout follows the visible row
// measured drives the shell width and fitted scales the row to the parent
export type LaminarSizing = "fixed" | "layout" | "measured" | "fitted";

type RenderPlanInput = {
  readonly variant: MorphContentVariant;
  readonly numberMode: MorphNumberMode;
  readonly slotMode: SlotMode;
  readonly autoSize: boolean;
  readonly hasLeading: boolean;
  readonly isCenteredShell: boolean;
};

export const isFittedSlotMode = (slotMode: SlotMode) =>
  slotMode === "reelStep" || slotMode === "input";

const resolveRenderer = (
  variant: MorphContentVariant,
  numberMode: MorphNumberMode
): LaminarRenderer => {
  if (variant !== "number") return variant;
  return numberMode === "morph" ? "number" : numberMode;
};

const resolveSizing = (
  renderer: LaminarRenderer,
  { slotMode, autoSize, hasLeading, isCenteredShell }: RenderPlanInput
): LaminarSizing => {
  if (renderer === "slots" && isFittedSlotMode(slotMode)) return "fitted";
  if (!autoSize) return "fixed";
  if (renderer === "slots" || renderer === "ticker") return "layout";
  if (renderer === "text" && !hasLeading && isCenteredShell) return "layout";
  return "measured";
};

// keep every rule that maps public props to a renderer in one place
export const resolveRenderPlan = (input: RenderPlanInput) => {
  const renderer = resolveRenderer(input.variant, input.numberMode);

  return { renderer, sizing: resolveSizing(renderer, input) };
};
