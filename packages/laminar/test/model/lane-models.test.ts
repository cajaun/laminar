import { splitDisplayUnits } from "../../src/model/display-units";
import {
  mergeDirectLanes,
  readDirectValue,
} from "../../src/model/direct-lanes";
import { getReelDelta, wrapReelPosition } from "../../src/model/digit-reel";
import { isEqualToDepth } from "../../src/model/equality";
import { resolveRenderPlan } from "../../src/model/render-plan";
import { classifyInputUnits } from "../../src/model/input-lanes";
import { findLaneChangeStart, getSlotLanes } from "../../src/model/slot-lanes";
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

describe("direct lanes", () => {
  const describeValue = (value: string) => {
    const { lanes, frame } = readDirectValue(value);
    return mergeDirectLanes([], [{ lanes, frame }]).map(
      ({ key, symbol }) => `${key}=${symbol ?? frame.get(key)}`
    );
  };

  test("DL-DT-001 names digits by their distance from the decimal point", () => {
    expect(describeValue("$1,234.50")).toEqual([
      "lead:0:$=$",
      "integer:3=1",
      "group:3:,=,",
      "integer:2=2",
      "integer:1=3",
      "integer:0=4",
      "point=.",
      "fraction:1=5",
      "fraction:2=0",
    ]);
  });

  test("DL-DT-002 keeps the suffix apart from the digits", () => {
    expect(describeValue("0%")).toEqual(["integer:0=0", "tail:0:%=%"]);
    expect(describeValue("--")).toEqual(["lead:0:-=-", "lead:1:-=-"]);
  });

  test("DL-ST-001 adds new lanes in place and reuses a complete list", () => {
    const short = mergeDirectLanes([], [readDirectValue("0%")]);
    const long = mergeDirectLanes(short, [readDirectValue("30.90%")]);

    expect(long.map(({ key }) => key)).toEqual([
      "integer:1",
      "integer:0",
      "point",
      "fraction:1",
      "fraction:2",
      "tail:0:%",
    ]);
    expect(mergeDirectLanes(long, [readDirectValue("4.48%")])).toBe(long);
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
  const describeLanes = (value: string, slotMode: "standard" | "reelStep" | "input", fromValue?: string) =>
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

  test("SL-DT-003 typed digits replace each other without a wheel", () => {
    expect(describeLanes("$5", "input", "$0")).toEqual([
      ["text", undefined],
      ["rising", 0],
    ]);
  });
});

describe("slot lane movement", () => {
  type Mode = "standard" | "reelStep" | "input";
  const lanes = (value: string, slotMode: Mode) => {
    const units = splitDisplayUnits(value);
    return getSlotLanes({
      units,
      slotMode,
      leadLength: 1,
      inputGlyphs:
        slotMode === "input" ? classifyInputUnits(units, "en-US") : undefined,
      inputKeys: slotMode === "input" ? units.map((_, index) => index) : undefined,
    });
  };

  test.each([
    ["a standard digit change keeps lanes still", "$12", "$13", "standard", -1],
    ["a stepped digit change moves the lanes after it", "$12", "$82", "reelStep", 1],
    ["an input digit change moves the lanes after it", "$12", "$13", "input", 2],
    ["equal input values keep lanes still", "$12", "$12", "input", -1],
    ["a new prefix moves every lane", "$1", "€1", "standard", 0],
    ["shrinking moves every standard digit", "$1,089", "$980", "standard", 1],
    ["growing moves every standard digit", "$980", "$1,234", "standard", 1],
    ["shrinking keeps the first stepped digit", "$1,089", "$1,08", "reelStep", 5],
  ] as const)("SL-REG-001 %s", (_id, previous, next, mode, expected) => {
    expect(
      findLaneChangeStart(lanes(previous, mode), lanes(next, mode), mode)
    ).toBe(expected);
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
