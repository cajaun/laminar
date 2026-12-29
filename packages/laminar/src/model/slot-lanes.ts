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
        // roll the first digit through the wheel and step the digits after it
        kind: isStepped && ordinal > 0 ? "rising" : "reel",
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

export type SlotStructure = {
  readonly units: readonly string[];
  // input modes also change shape when a glyph changes its role
  readonly inputGlyphs?: readonly InputGlyph[];
};

const isSameSlot = (
  previous: SlotStructure,
  next: SlotStructure,
  index: number
) => {
  const previousUnit = previous.units[index];
  const nextUnit = next.units[index];

  if (next.inputGlyphs) {
    const previousGlyph = previous.inputGlyphs?.[index];
    const nextGlyph = next.inputGlyphs[index];

    return (
      previousUnit === nextUnit &&
      previousGlyph?.kind === nextGlyph.kind &&
      previousGlyph?.role === nextGlyph.role
    );
  }

  return (
    previousUnit === nextUnit ||
    (isAsciiDigit(previousUnit) && isAsciiDigit(nextUnit))
  );
};

// find the first lane that moves so the lanes before it keep still
export const findStructureChangeStart = (
  previous: SlotStructure,
  next: SlotStructure
) => {
  if (Boolean(previous.inputGlyphs) !== Boolean(next.inputGlyphs)) return 0;

  const sharedLength = Math.min(previous.units.length, next.units.length);
  for (let index = 0; index < sharedLength; index += 1) {
    if (!isSameSlot(previous, next, index)) return index;
  }

  return previous.units.length === next.units.length ? -1 : sharedLength;
};
