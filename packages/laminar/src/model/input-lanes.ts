import { isAsciiDigit } from "./display-units";

export type InputGlyphKind = "digit" | "group" | "decimal" | "text";
export type InputGlyphRole = "prefix" | "body" | "suffix";

export type InputGlyph = {
  readonly kind: InputGlyphKind;
  readonly role: InputGlyphRole;
};

type InputLaneState = {
  readonly laneKeys: readonly number[];
  readonly glyphs: readonly InputGlyph[];
  readonly nextSeed: number;
};

type LocaleSeparators = {
  readonly decimal?: string;
  readonly group?: string;
};

const localeSeparatorCache = new Map<string, LocaleSeparators>();
const punctuationPattern = /^[\p{P}\s]+$/u;

const prefixText: InputGlyph = { kind: "text", role: "prefix" };
const bodyText: InputGlyph = { kind: "text", role: "body" };
const suffixText: InputGlyph = { kind: "text", role: "suffix" };
const bodyDigit: InputGlyph = { kind: "digit", role: "body" };
const bodyGroup: InputGlyph = { kind: "group", role: "body" };
const bodyDecimal: InputGlyph = { kind: "decimal", role: "body" };

const getLocaleSeparators = (locale?: string): LocaleSeparators => {
  if (!locale || typeof Intl === "undefined" || !Intl.NumberFormat) return {};

  const cached = localeSeparatorCache.get(locale);
  if (cached) return cached;

  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    const separators = {
      decimal: parts.find((part) => part.type === "decimal")?.value,
      group: parts.find((part) => part.type === "group")?.value,
    };
    localeSeparatorCache.set(locale, separators);
    return separators;
  } catch {
    return {};
  }
};

export const classifyInputUnits = (
  units: readonly string[],
  locale?: string,
): readonly InputGlyph[] => {
  const separators = getLocaleSeparators(locale);
  let firstDigit = -1;
  let lastDigit = -1;
  let commaCount = 0;
  let periodCount = 0;
  let lastComma = -1;
  let lastPeriod = -1;
  let invalidBetweenDigits = false;
  let numericBody = true;

  for (let index = 0; index < units.length; index += 1) {
    const unit = units[index];
    if (isAsciiDigit(unit)) {
      if (firstDigit < 0) firstDigit = index;
      if (lastDigit >= 0 && invalidBetweenDigits) numericBody = false;
      lastDigit = index;
      invalidBetweenDigits = false;
    } else if (unit === ",") {
      commaCount += 1;
      lastComma = index;
    } else if (unit === ".") {
      periodCount += 1;
      lastPeriod = index;
    }

    if (
      lastDigit >= 0 &&
      !isAsciiDigit(unit) &&
      unit !== separators.decimal &&
      unit !== separators.group &&
      !punctuationPattern.test(unit)
    ) {
      invalidBetweenDigits = true;
    }
  }
  if (firstDigit < 0 || lastDigit < firstDigit) {
    return units.map(() => bodyText);
  }

  let lastNumericIndex = lastDigit;
  while (lastNumericIndex + 1 < units.length) {
    const nextUnit = units[lastNumericIndex + 1];
    if (
      nextUnit !== separators.decimal &&
      nextUnit !== separators.group &&
      nextUnit !== "." &&
      nextUnit !== ","
    ) {
      break;
    }
    lastNumericIndex += 1;
  }

  if (!numericBody) return units.map(() => bodyText);

  let decimalIndex = -1;
  if (separators.decimal) {
    let decimalCount = 0;
    for (let index = firstDigit + 1; index <= lastNumericIndex; index += 1) {
      if (units[index] === separators.decimal) {
        decimalIndex = index;
        decimalCount += 1;
      }
    }
    if (decimalCount !== 1) decimalIndex = -1;
  } else {
    if (
      periodCount === 1 &&
      lastPeriod > firstDigit &&
      lastPeriod <= lastNumericIndex
    ) {
      decimalIndex = lastPeriod;
    }
    if (
      commaCount === 1 &&
      lastComma > firstDigit &&
      lastComma <= lastNumericIndex &&
      lastComma > decimalIndex
    ) {
      decimalIndex = lastComma;
    }
  }

  const glyphs: InputGlyph[] = [];
  for (let index = 0; index < units.length; index += 1) {
    if (index < firstDigit) glyphs.push(prefixText);
    else if (index > lastNumericIndex) glyphs.push(suffixText);
    else if (isAsciiDigit(units[index])) glyphs.push(bodyDigit);
    else glyphs.push(index === decimalIndex ? bodyDecimal : bodyGroup);
  }
  return glyphs;
};

const pairSequenceEdges = (
  previousIndexes: readonly number[],
  nextIndexes: readonly number[],
  matchOfNext: number[],
  previousKeys: readonly number[],
  canPair: (previousIndex: number, nextIndex: number) => boolean,
  previousStart = 0,
  previousEnd = previousIndexes.length,
  nextStart = 0,
  nextEnd = nextIndexes.length,
) => {
  let prefix = 0;
  while (
    previousStart + prefix < previousEnd &&
    nextStart + prefix < nextEnd &&
    canPair(
      previousIndexes[previousStart + prefix],
      nextIndexes[nextStart + prefix],
    )
  ) {
    const previousIndex = previousIndexes[previousStart + prefix];
    const nextIndex = nextIndexes[nextStart + prefix];
    matchOfNext[nextIndex] = previousKeys[previousIndex];
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < previousEnd - previousStart - prefix &&
    suffix < nextEnd - nextStart - prefix &&
    canPair(
      previousIndexes[previousEnd - 1 - suffix],
      nextIndexes[nextEnd - 1 - suffix],
    )
  ) {
    const previousIndex = previousIndexes[previousEnd - 1 - suffix];
    const nextIndex = nextIndexes[nextEnd - 1 - suffix];
    matchOfNext[nextIndex] = previousKeys[previousIndex];
    suffix += 1;
  }
};

const pairSequence = (
  previousIndexes: readonly number[],
  nextIndexes: readonly number[],
  matchOfNext: number[],
  previousKeys: readonly number[],
  canPair: (previousIndex: number, nextIndex: number) => boolean,
  previousBoundary?: number,
  nextBoundary?: number,
) => {
  if (previousBoundary === undefined || nextBoundary === undefined) {
    pairSequenceEdges(
      previousIndexes,
      nextIndexes,
      matchOfNext,
      previousKeys,
      canPair,
    );
    return;
  }

  let previousSplit = 0;
  while (
    previousSplit < previousIndexes.length &&
    previousIndexes[previousSplit] < previousBoundary
  ) {
    previousSplit += 1;
  }
  let nextSplit = 0;
  while (
    nextSplit < nextIndexes.length &&
    nextIndexes[nextSplit] < nextBoundary
  ) {
    nextSplit += 1;
  }
  pairSequenceEdges(
    previousIndexes,
    nextIndexes,
    matchOfNext,
    previousKeys,
    canPair,
    0,
    previousSplit,
    0,
    nextSplit,
  );
  pairSequenceEdges(
    previousIndexes,
    nextIndexes,
    matchOfNext,
    previousKeys,
    canPair,
    previousSplit,
    previousIndexes.length,
    nextSplit,
    nextIndexes.length,
  );
};

type GlyphIndexes = {
  readonly text: number[];
  readonly decimals: number[];
  readonly groups: number[];
  readonly digits: number[];
  readonly digitsBefore: number[];
  readonly integerDigitCount: number;
};

const collectGlyphIndexes = (
  glyphs: readonly InputGlyph[],
): GlyphIndexes => {
  const text: number[] = [];
  const decimals: number[] = [];
  const groups: number[] = [];
  const digits: number[] = [];
  const digitsBefore = new Array<number>(glyphs.length);
  let integerDigitCount = 0;
  let digitCount = 0;
  let decimalIndex = -1;

  for (let index = 0; index < glyphs.length; index += 1) {
    const glyph = glyphs[index];
    digitsBefore[index] = digitCount;

    if (glyph.kind === "text") text.push(index);
    else if (glyph.kind === "decimal") {
      decimals.push(index);
      if (decimalIndex < 0) decimalIndex = index;
    } else if (glyph.kind === "group") groups.push(index);
    else {
      digits.push(index);
      digitCount += 1;
      if (decimalIndex < 0) integerDigitCount += 1;
    }
  }

  return {
    text,
    decimals,
    groups,
    digits,
    digitsBefore,
    integerDigitCount,
  };
};

const getUnitBoundary = (units: readonly string[], caretIndex: number) => {
  let offset = 0;
  for (let index = 0; index < units.length; index += 1) {
    if (offset >= caretIndex) return index;
    offset += units[index].length;
    if (offset >= caretIndex) return index + 1;
  }
  return units.length;
};

const getEditBoundaries = (
  previousUnits: readonly string[],
  nextUnits: readonly string[],
  caretIndex?: number,
) => {
  if (caretIndex === undefined) return undefined;

  const nextBoundary = getUnitBoundary(nextUnits, Math.max(0, caretIndex));
  const lengthChange = nextUnits.length - previousUnits.length;
  const replacedUnit = lengthChange === 0 ? 1 : 0;
  const previousBoundary = Math.max(
    0,
    Math.min(
      previousUnits.length,
      nextBoundary - lengthChange - replacedUnit,
    ),
  );

  return { previousBoundary, nextBoundary };
};

const pairDigits = (
  previousUnits: readonly string[],
  nextUnits: readonly string[],
  previousIndexes: readonly number[],
  nextIndexes: readonly number[],
  previousStart: number,
  previousEnd: number,
  nextStart: number,
  nextEnd: number,
  matchOfNext: number[],
  previousKeys: readonly number[],
  previousBoundary?: number,
  nextBoundary?: number,
) => {
  const previousCount = previousEnd - previousStart;
  const nextCount = nextEnd - nextStart;
  if (previousCount === nextCount) {
    for (let offset = 0; offset < previousCount; offset += 1) {
      const previousIndex = previousIndexes[previousStart + offset];
      const nextIndex = nextIndexes[nextStart + offset];
      matchOfNext[nextIndex] = previousKeys[previousIndex];
    }
    return;
  }

  let previousPrefixEnd = previousStart;
  if (previousBoundary !== undefined) {
    while (
      previousPrefixEnd < previousEnd &&
      previousIndexes[previousPrefixEnd] < previousBoundary
    ) {
      previousPrefixEnd += 1;
    }
  } else {
    previousPrefixEnd = previousEnd;
  }
  let nextPrefixEnd = nextStart;
  if (nextBoundary !== undefined) {
    while (
      nextPrefixEnd < nextEnd &&
      nextIndexes[nextPrefixEnd] < nextBoundary
    ) {
      nextPrefixEnd += 1;
    }
  } else {
    nextPrefixEnd = nextEnd;
  }

  let prefix = 0;
  while (
    previousStart + prefix < previousPrefixEnd &&
    nextStart + prefix < nextPrefixEnd &&
    previousUnits[previousIndexes[previousStart + prefix]] ===
      nextUnits[nextIndexes[nextStart + prefix]]
  ) {
    const previousIndex = previousIndexes[previousStart + prefix];
    const nextIndex = nextIndexes[nextStart + prefix];
    matchOfNext[nextIndex] = previousKeys[previousIndex];
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < previousCount - prefix &&
    suffix < nextCount - prefix &&
    (previousBoundary === undefined ||
      previousIndexes[previousEnd - 1 - suffix] >= previousBoundary) &&
    (nextBoundary === undefined ||
      nextIndexes[nextEnd - 1 - suffix] >= nextBoundary) &&
    previousUnits[previousIndexes[previousEnd - 1 - suffix]] ===
      nextUnits[nextIndexes[nextEnd - 1 - suffix]]
  ) {
    const previousIndex = previousIndexes[previousEnd - 1 - suffix];
    const nextIndex = nextIndexes[nextEnd - 1 - suffix];
    matchOfNext[nextIndex] = previousKeys[previousIndex];
    suffix += 1;
  }
};

export const reconcileInputLanes = (
  previousUnits: readonly string[],
  nextUnits: readonly string[],
  previousGlyphs: readonly InputGlyph[],
  nextGlyphs: readonly InputGlyph[],
  previousKeys: readonly number[],
  seed: number,
  caretIndex?: number,
): InputLaneState => {
  const matchOfNext = new Array<number>(nextUnits.length).fill(-1);
  const editBoundaries = getEditBoundaries(
    previousUnits,
    nextUnits,
    caretIndex,
  );
  const previousIndexes = collectGlyphIndexes(previousGlyphs);
  const nextIndexes = collectGlyphIndexes(nextGlyphs);

  const canPairText = (previousIndex: number, nextIndex: number) =>
    previousGlyphs[previousIndex].role === nextGlyphs[nextIndex].role &&
    previousUnits[previousIndex] === nextUnits[nextIndex];
  pairSequence(
    previousIndexes.text,
    nextIndexes.text,
    matchOfNext,
    previousKeys,
    canPairText,
    editBoundaries?.previousBoundary,
    editBoundaries?.nextBoundary,
  );

  pairSequence(
    previousIndexes.decimals,
    nextIndexes.decimals,
    matchOfNext,
    previousKeys,
    (previousIndex, nextIndex) =>
      previousUnits[previousIndex] === nextUnits[nextIndex],
    editBoundaries?.previousBoundary,
    editBoundaries?.nextBoundary,
  );

  if (
    previousIndexes.integerDigitCount === nextIndexes.integerDigitCount
  ) {
    pairSequence(
      previousIndexes.groups,
      nextIndexes.groups,
      matchOfNext,
      previousKeys,
      (previousIndex, nextIndex) =>
        previousUnits[previousIndex] === nextUnits[nextIndex] &&
        previousIndexes.digitsBefore[previousIndex] ===
          nextIndexes.digitsBefore[nextIndex],
      editBoundaries?.previousBoundary,
      editBoundaries?.nextBoundary,
    );
  }

  pairDigits(
    previousUnits,
    nextUnits,
    previousIndexes.digits,
    nextIndexes.digits,
    0,
    previousIndexes.integerDigitCount,
    0,
    nextIndexes.integerDigitCount,
    matchOfNext,
    previousKeys,
    editBoundaries?.previousBoundary,
    editBoundaries?.nextBoundary,
  );
  pairDigits(
    previousUnits,
    nextUnits,
    previousIndexes.digits,
    nextIndexes.digits,
    previousIndexes.integerDigitCount,
    previousIndexes.digits.length,
    nextIndexes.integerDigitCount,
    nextIndexes.digits.length,
    matchOfNext,
    previousKeys,
    editBoundaries?.previousBoundary,
    editBoundaries?.nextBoundary,
  );

  let nextSeed = seed;
  const laneKeys = matchOfNext.map((key) => (key >= 0 ? key : nextSeed++));

  return { laneKeys, glyphs: nextGlyphs, nextSeed };
};

export const getInputLaneSnapshot = (
  units: readonly string[],
  locale?: string,
): Omit<InputLaneState, "nextSeed"> => {
  return {
    laneKeys: units.map((_, index) => index),
    glyphs: classifyInputUnits(units, locale),
  };
};
