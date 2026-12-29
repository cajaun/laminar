import {
  findFractionStartIndex,
  findNumericLeadLength,
  splitDisplayUnits,
} from "./display-units";

export type TickerFrame = {
  readonly units: readonly string[];
  readonly leadLength: number;
};

export type TickerGlyph = {
  readonly key: string;
  readonly unit: string;
  readonly isFractional: boolean;
};

export const getTickerGlyphMetricKey = (unit: string, isFractional: boolean) => {
  "worklet";

  return `${isFractional ? "fraction" : "main"}:${unit}`;
};

const getBodyLaneFractionRole = (
  frame: TickerFrame,
  laneFromRight: number,
) => {
  const unitIndex = frame.units.length - 1 - laneFromRight;
  if (unitIndex < frame.leadLength || unitIndex >= frame.units.length) {
    return undefined;
  }

  return unitIndex >= findFractionStartIndex(frame.units);
};

// split each formatted value into stable prefix and numeric lanes
const getTickerLaneUnit = (
  frame: TickerFrame,
  laneIndex: number,
  layoutLeadLength: number,
  layoutBodyLength: number,
): string | null => {
  let valueIndex = -1;
  if (laneIndex < layoutLeadLength) {
    if (laneIndex < frame.leadLength) valueIndex = laneIndex;
  } else {
    const laneFromRight =
      layoutBodyLength - 1 - (laneIndex - layoutLeadLength);
    const frameBodyLength = frame.units.length - frame.leadLength;
    const frameBodyIndex = frameBodyLength - 1 - laneFromRight;
    if (frameBodyIndex >= 0 && frameBodyIndex < frameBodyLength) {
      valueIndex = frame.leadLength + frameBodyIndex;
    }
  }

  if (valueIndex < 0 || valueIndex >= frame.units.length) {
    return null;
  }

  return frame.units[valueIndex] ?? null;
};

export const getTickerFrame = (value: string): TickerFrame => {
  const units = splitDisplayUnits(value);
  return { units, leadLength: findNumericLeadLength(units) };
};

// align every frame on its first digit and size the row for the longest one
export const createTickerLayout = (
  frames: readonly TickerFrame[],
  fallbackFrame: TickerFrame,
  hasSmallFraction: boolean,
) => {
  const allFrames = [...frames, fallbackFrame];
  let leadLength = 0;
  let bodyLength = 0;
  const glyphs = new Map<string, TickerGlyph>();

  for (const frame of allFrames) {
    leadLength = Math.max(leadLength, frame.leadLength);
    bodyLength = Math.max(bodyLength, frame.units.length - frame.leadLength);
    const fractionStartIndex = findFractionStartIndex(frame.units);

    frame.units.forEach((unit, index) => {
      const isFractional = hasSmallFraction && index >= fractionStartIndex;
      const key = getTickerGlyphMetricKey(unit, isFractional);
      glyphs.set(key, { key, unit, isFractional });
    });
  }

  const lanes = Array.from({ length: leadLength + bodyLength }, (_, index) => {
    const isLead = index < leadLength;
    const laneFromRight = leadLength + bodyLength - 1 - index;
    const fractionRoles = isLead
      ? []
      : allFrames
          .map((frame) => getBodyLaneFractionRole(frame, laneFromRight))
          .filter((role) => role !== undefined);

    return {
      key: isLead ? `native:lead:${index}` : `native:body:${laneFromRight}`,
      values: frames.map((frame) =>
        getTickerLaneUnit(frame, index, leadLength, bodyLength),
      ),
      fallbackUnit:
        getTickerLaneUnit(fallbackFrame, index, leadLength, bodyLength) ?? "0",
      isFractional:
        hasSmallFraction && fractionRoles.length > 0 && fractionRoles.every(Boolean),
    };
  });

  return { lanes, glyphs: Array.from(glyphs.values()) };
};
