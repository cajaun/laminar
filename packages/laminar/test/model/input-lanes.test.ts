import { splitDisplayUnits } from "../../src/model/display-units";
import {
  classifyInputUnits,
  getInputLaneSnapshot,
  reconcileInputLanes,
} from "../../src/model/input-lanes";

// d marks digits, g groups, e decimals, t body text, P prefixes, and S suffixes
const kindMarks = { digit: "d", group: "g", decimal: "e", text: "t" } as const;

const classify = (value: string, locale?: string) =>
  classifyInputUnits(splitDisplayUnits(value), locale)
    .map(({ kind, role }) =>
      role === "body" ? kindMarks[kind] : role[0].toUpperCase()
    )
    .join("");

// return the previous index that each next unit keeps, or a dash for new units
const edit = (previous: string, next: string, caretIndex?: number, locale?: string) => {
  const previousUnits = splitDisplayUnits(previous);
  const nextUnits = splitDisplayUnits(next);
  const before = getInputLaneSnapshot(previousUnits, locale);
  const after = getInputLaneSnapshot(nextUnits, locale);
  const { laneKeys, nextSeed } = reconcileInputLanes(
    previousUnits,
    nextUnits,
    before.glyphs,
    after.glyphs,
    before.laneKeys,
    previousUnits.length,
    caretIndex
  );

  expect(new Set(laneKeys).size).toBe(nextUnits.length);
  expect(nextSeed).toBeGreaterThanOrEqual(previousUnits.length);
  return laneKeys
    .map((key) => (key < previousUnits.length ? String(key) : "-"))
    .join(" ");
};

describe("input glyph roles", () => {
  test.each([
    ["IL-EP-001 formatted amount", "$1,234.50 USD", undefined, "PdgdddeddSSSS"],
    ["IL-EP-002 trailing separator", "12.", undefined, "dde"],
    ["IL-EP-003 repeated group without a decimal", "1,234,567", undefined, "dgdddgddd"],
    ["IL-EP-004 no digits", "abc", undefined, "ttt"],
    ["IL-EP-005 letters inside the number", "1a2", undefined, "ttt"],
    ["IL-EP-006 german separators", "1.234,5", "de-DE", "dgddded"],
    ["IL-EP-007 locale group only", "1,234", "en-US", "dgddd"],
    ["IL-EP-008 invalid locale", "1.5", "not a locale", "ded"],
  ] as const)("%s", (_id, value, locale, expected) => {
    expect(classify(value, locale)).toBe(expected);
  });
});

describe("input lane identity", () => {
  test.each([
    ["IL-ST-001 append keeps every digit", "$12", "$123", undefined, "0 1 2 -"],
    ["IL-ST-002 delete keeps the remaining digits", "$123", "$12", undefined, "0 1 2"],
    ["IL-ST-003 insert at the caret", "122", "1222", 2, "0 - 1 2"],
    ["IL-ST-004 a new group shifts digits only", "$999", "$9,991", 6, "0 1 - 2 3 -", "en-US"],
    ["IL-ST-010 a moved group enters", "1,234", "1,2345", undefined, "0 - 2 3 4 -", "en-US"],
    ["IL-ST-005 equal length keeps lanes", "$1,234.5", "$1,274.5", undefined, "0 1 2 3 4 5 6 7"],
    ["IL-ST-006 replace at the caret", "$1,234", "$1,934", 4, "0 1 2 3 4 5"],
    ["IL-ST-007 fraction appends after the decimal", "1.5", "1.55", undefined, "0 1 2 -"],
    ["IL-ST-008 a changed prefix enters", "$12", "€12", undefined, "- 1 2"],
    ["IL-ST-009 suffix stays while digits grow", "12 kg", "123 kg", 3, "0 1 - 2 3 4"],
    ["IL-BVA-001 clear", "12", "", 0, ""],
    ["IL-BVA-002 first digit", "", "1", 1, "-"],
  ] as const)("%s", (...row) => {
    const [, previous, next, caretIndex, expected, locale] = row;
    expect(edit(previous, next, caretIndex, locale)).toBe(expected);
  });
});
