import { splitDisplayUnits } from "../../src/model/display-units";
import { getReelDelta, wrapReelPosition } from "../../src/model/digit-reel";
import { isEqualToDepth } from "../../src/model/equality";
import { resolveRenderPlan } from "../../src/model/render-plan";
import { classifyInputUnits } from "../../src/model/input-lanes";
import { findStructureChangeStart, getSlotLanes } from "../../src/model/slot-lanes";
import { createTickerLayout, getTickerFrame } from "../../src/model/ticker-frames";

describe("digit reel", () => {
  test.each([
    ["up without a wrap", 2, 5, 1, 3],
    ["up through nine", 9, 1, 1, 2],
    ["down through zero", 1, 9, -1, -2],
    ["without a direction", 8, 2, 0, -6],
    ["unchanged", 4, 4, -1, 0],
  ])("DR-DT-001 travels %s", (_id, from, to, direction, delta) => {
    expect(getReelDelta(from, to, direction)).toBe(delta);
  });

  test("DR-BVA-001 wraps every turn into one wheel", () => {
    expect([-11, -1, 0, 9.5, 10, 127].map(wrapReelPosition)).toEqual([
      9, 9, 0, 9.5, 0, 7,
    ]);
  });
});

describe("style equality", () => {
  test("EQ-DT-001 compares nested values within a bounded depth", () => {
    const left = { fontVariant: ["tabular-nums"], transform: [{ scale: 1 }] };

    expect(isEqualToDepth(left, structuredClone(left), 4)).toBe(true);
    expect(isEqualToDepth(left, structuredClone(left), 2)).toBe(false);
    expect(isEqualToDepth({ a: 1 }, { b: 1 }, 4)).toBe(false);
    expect(isEqualToDepth([1], [1, 2], 4)).toBe(false);
    expect(isEqualToDepth([], {}, 4)).toBe(false);
    expect(isEqualToDepth(new Map(), new Map(), 4)).toBe(false);
  });
});

describe("render plan", () => {
  const base = {
    variant: "text",
    numberMode: "morph",
    slotMode: "standard",
    autoSize: true,
    hasLeading: false,
    isCenteredShell: false,
  } as const;

  test.each([
    ["text", {}, "text", "measured"],
    ["centered text", { isCenteredShell: true }, "text", "layout"],
    ["centered text with leading", { isCenteredShell: true, hasLeading: true }, "text", "measured"],
    ["number", { variant: "number" }, "number", "measured"],
    ["ticker", { variant: "number", numberMode: "ticker" }, "ticker", "layout"],
    ["number slots", { variant: "number", numberMode: "slots" }, "slots", "layout"],
    ["fixed slots", { variant: "slots", autoSize: false }, "slots", "fixed"],
    ["fitted slots", { variant: "slots", slotMode: "input", autoSize: false }, "slots", "fitted"],
  ] as const)("RP-DT-001 %s", (_id, input, renderer, sizing) => {
    expect(resolveRenderPlan({ ...base, ...input })).toEqual({ renderer, sizing });
  });
});

describe("slot lanes", () => {
  const describeLanes = (value: string, slotMode: "standard" | "reelStep", fromValue?: string) =>
    getSlotLanes({ units: splitDisplayUnits(value), slotMode, leadLength: 1, fromValue }).map(
      ({ kind, initialDigit }) => [kind, initialDigit]
    );

  test("SL-DT-001 standard lanes match previous digits by place value", () => {
    expect(describeLanes("$123", "standard", "$45")).toEqual([
      ["text", undefined],
      ["reel", undefined],
      ["reel", 4],
      ["reel", 5],
    ]);
  });

  test("SL-DT-002 stepped lanes match previous digits by order", () => {
    expect(describeLanes("$1,23", "reelStep", "$45")).toEqual([
      ["text", undefined],
      ["reel", 4],
      ["separator", undefined],
      ["rising", 5],
      ["rising", undefined],
    ]);
  });
});

describe("slot structure", () => {
  const structure = (value: string, isInput: boolean) => {
    const units = splitDisplayUnits(value);
    return { units, inputGlyphs: isInput ? classifyInputUnits(units, "en-US") : undefined };
  };

  test.each([
    ["a digit change keeps standard lanes still", "$12", "$13", false, -1],
    ["a digit change moves input lanes after it", "$12", "$13", true, 2],
    ["growth starts at the first new lane", "$12", "$123", false, 3],
    ["a new group starts at the group", "$123", "$1,234", false, 2],
    ["a changed prefix moves every lane", "$1", "€1", false, 0],
    ["an equal input value keeps lanes still", "$12", "$12", true, -1],
  ] as const)("SS-DT-001 %s", (_id, previous, next, isInput, expected) => {
    expect(
      findStructureChangeStart(structure(previous, isInput), structure(next, isInput))
    ).toBe(expected);
  });

  test("SS-DT-002 a slot mode change moves every lane", () => {
    expect(findStructureChangeStart(structure("1", false), structure("1", true))).toBe(0);
  });
});

describe("ticker frames", () => {
  test("TF-DT-001 aligns frames from the right and shares fraction roles", () => {
    const frames = ["$9.50", "12.25"].map(getTickerFrame);
    const { lanes, glyphs } = createTickerLayout(frames, frames[0], true);

    expect(lanes.map((lane) => lane.values)).toEqual([
      ["$", null],
      [null, "1"],
      ["9", "2"],
      [".", "."],
      ["5", "2"],
      ["0", "5"],
    ]);
    expect(lanes.map((lane) => lane.isFractional)).toEqual([
      false, false, false, true, true, true,
    ]);
    expect(glyphs.filter((glyph) => glyph.unit === "2")).toHaveLength(2);
  });
});
