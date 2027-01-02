import type { SlotMode } from "../types";
import {
  findNumericLeadLength,
  isAsciiDigit,
  splitDisplayUnits,
} from "./display-units";
import type { InputGlyph } from "./input-lanes";
import { isFittedSlotMode } from "./render-plan";

type SlotLaneKind = "text" | "reel" | "rising" | "separator";

export type SlotLane = {
  readonly key: string;
  readonly unit: string;
  readonly kind: SlotLaneKind;
  readonly isLead: boolean;
  // continue from the digit that another renderer displayed last
  readonly initialDigit?: number;
};

type SlotLanesInput = {
  readonly units: readonly string[];
  readonly slotMode: SlotMode;
  readonly leadLength: number;
  readonly inputGlyphs?: readonly InputGlyph[];
  readonly inputKeys?: readonly number[];
  readonly fromValue?: string;
};

// match previous digits by place value or by order for reel step modes
const createInitialDigitReader = (
  fromValue: string | undefined,
  unitCount: number,
  byOrder: boolean
) => {
  if (!fromValue) return () => undefined;

  const units = splitDisplayUnits(fromValue);
  const tail = units.slice(findNumericLeadLength(units));
  const digits = tail.filter(isAsciiDigit);

  return (index: number, digitOrdinal: number) => {
    const unit = byOrder
      ? digits[digitOrdinal]
      : tail[tail.length - (unitCount - index)];

    return unit !== undefined && isAsciiDigit(unit) ? Number(unit) : undefined;
  };
};

// decide the identity and motion of each lane without rendering it
export const getSlotLanes = ({
  units,
  slotMode,
  leadLength,
  inputGlyphs,
  inputKeys,
  fromValue,
}: SlotLanesInput): readonly SlotLane[] => {
  const isStepped = isFittedSlotMode(slotMode);
  const readInitialDigit = createInitialDigitReader(
    fromValue,
    units.length,
    isStepped
  );
  let digitOrdinal = 0;

  return units.map((unit, index): SlotLane => {
    const glyph = inputGlyphs?.[index];
    const isLead = glyph ? glyph.role === "prefix" : index < leadLength;
    const isDigit = glyph ? glyph.kind === "digit" : isAsciiDigit(unit);
    const isSeparator =
      isStepped &&
      !isLead &&
      (glyph
        ? glyph.kind === "group" || glyph.kind === "decimal"
        : unit === "," || unit === ".");
    const inputKey = inputKeys ? `slot:input:${inputKeys[index]}` : undefined;

    if (isDigit && !isLead) {
      const ordinal = digitOrdinal++;

      return {
        key:
          inputKey ??
          (isStepped
            ? `slot:reel-step:${ordinal}`
            : `slot:${units.length - 1 - index}`),
        unit,
        // roll the first reel step digit through the wheel and step the rest
        // typed digits replace each other without the numbers between them
        kind:
          isStepped && (ordinal > 0 || slotMode === "input")
            ? "rising"
            : "reel",
        isLead,
        initialDigit: readInitialDigit(index, ordinal),
      };
    }

    if (isSeparator) {
      return {
        key: inputKey ?? `slot:separator:${unit}:${digitOrdinal}`,
        unit,
        kind: "separator",
        isLead,
      };
    }

    return {
      key:
        inputKey ??
        (isLead ? `lead:${index}` : `slot:${units.length - 1 - index}`),
      unit,
      kind: "text",
      isLead,
    };
  });
};

const isStillLane = (
  previous: SlotLane | undefined,
  next: SlotLane | undefined,
  hasEqualDigitWidths: boolean
) =>
  previous !== undefined &&
  next !== undefined &&
  previous.key === next.key &&
  previous.kind === next.kind &&
  (previous.unit === next.unit ||
    (hasEqualDigitWidths && next.kind === "reel"));

// find the first lane that moves so the lanes before it keep still
// compare keys because a lane can keep its digit and still change place
// a moving lane that loses its layout transition stops at its old target
export const findLaneChangeStart = (
  previous: readonly SlotLane[],
  next: readonly SlotLane[],
  slotMode: SlotMode
) => {
  // stepped lanes follow each digit width while standard reels share one
  const hasEqualDigitWidths = !isFittedSlotMode(slotMode);
  const laneCount = Math.max(previous.length, next.length);

  for (let index = 0; index < laneCount; index += 1) {
    if (!isStillLane(previous[index], next[index], hasEqualDigitWidths)) {
      return index;
    }
  }

  return -1;
};
