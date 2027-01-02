import { act } from "react-test-renderer";
import { useFittedContent } from "../../src/hooks/use-fitted-content";
import { useGlyphMetrics } from "../../src/hooks/use-glyph-metrics";
import { renderHook } from "../support/render-hook";

describe("glyph metrics", () => {
  test("GM-ST-001 publishes complete sets and ignores replaced styles", () => {
    const keys = ["1", "2"];
    const hook = renderHook(
      ({ styleKey }: { styleKey: string }) => useGlyphMetrics(keys, styleKey),
      { styleKey: "small" }
    );
    const captureSmall = hook.result.captureWidth;

    act(() => captureSmall("1", 5));
    expect(hook.result.isReady).toBe(false);
    act(() => captureSmall("1", 5));
    act(() => captureSmall("2", 6));
    expect(hook.result).toMatchObject({ isReady: true, widths: { 1: 5, 2: 6 } });

    hook.rerender({ styleKey: "large" });
    expect(hook.result.isReady).toBe(false);
    act(() => {
      captureSmall("1", 99);
      hook.result.captureWidth("1", 10);
      hook.result.captureWidth("2", 12);
    });
    expect(hook.result.widths).toEqual({ 1: 10, 2: 12 });
  });

  test("GM-DT-001 sums known glyphs and shares tabular digit widths", () => {
    const style = { fontVariant: ["tabular-nums" as const] };
    const hook = renderHook(
      ({ value }: { value: string }) => useFittedContent(value, style, "key", true, true),
      { value: "$12" }
    );

    expect(hook.result.missingGlyphs).toEqual(["$", "0"]);
    act(() => {
      hook.result.captureWidth("$", 7.25);
      hook.result.captureWidth("0", 10);
    });
    expect(hook.result.contentWidth).toBe(28);

    hook.rerender({ value: "$98765" });
    expect(hook.result).toMatchObject({ isReady: true, contentWidth: 58 });

    hook.rerender({ value: "$9.5" });
    expect(hook.result).toMatchObject({
      isReady: false,
      contentWidth: undefined,
      missingGlyphs: ["."],
    });
  });

  test.each([
    ["GM-REG-001 fits the zero width cell of a rolling first digit", true, 24],
    ["GM-REG-002 fits the own width of a typed first digit", false, 20],
  ] as const)("%s", (_id, rollsFirstDigit, expected) => {
    const hook = renderHook(
      () => useFittedContent("$11", undefined, "key", true, rollsFirstDigit),
      undefined
    );

    act(() => {
      hook.result.captureWidth("$", 8);
      hook.result.captureWidth("0", 10);
      hook.result.captureWidth("1", 6);
    });
    expect(hook.result.contentWidth).toBe(expected);
  });
});
