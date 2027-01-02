import React from "react";
import { StyleSheet, Text, View } from "react-native";
import TestRenderer, { act } from "react-test-renderer";
import type { MotionRecipe } from "../../src/types";
import { NumberRun } from "../../src/view/number-run";
import { SlotsRun } from "../../src/view/slots-run";
import { TickerRun } from "../../src/view/ticker-run";
import { TextRun } from "../../src/view/text-run";

const enterTransition = jest.fn(() => ({
  initialValues: {},
  animations: {},
}));
const exitTransition = jest.fn(() => ({
  initialValues: {},
  animations: {},
}));
const driveNumber = jest.fn((value: number) => value);
const driveLayout = jest.fn((value: number) => value);
const motionRecipe: MotionRecipe = {
  durationMs: 120,
  easing: ((value: number) => value) as never,
  layoutTransition: {} as never,
  enterTransition,
  exitTransition,
  driveNumber,
  driveLayout,
};

describe("rendered run contracts", () => {
  test("RUN-ST-001 TextRun suppresses enter on mount and enables it after change", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <TextRun
          value="AB"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    expect(
      renderer.root.findAllByType(Text).every((text) => !text.props.entering)
    ).toBe(true);
    expect(
      renderer.root.findAllByType(Text).every((text) => !text.props.layout)
    ).toBe(true);

    act(() => {
      renderer.update(
        <TextRun
          value="AC"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    expect(
      renderer.root.findAllByType(Text).some((text) => text.props.entering)
    ).toBe(true);
    expect(
      renderer.root.findAllByType(Text).some((text) => text.props.layout)
    ).toBe(true);
  });

  test("RUN-ST-004 TextRun holds a new value until autosize is ready", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <TextRun
          value="Send Request"
          motionRecipe={motionRecipe}
          align="left"
          ready
        />
      );
    });

    act(() => {
      renderer.update(
        <TextRun
          value="Sending Request"
          leading={<Text>icon</Text>}
          leadingKey="sending"
          leadingGap={4}
          motionRecipe={motionRecipe}
          align="left"
          ready={false}
        />
      );
    });

    expect(
      renderer.root.findAllByType(Text).some((node) => node.props.children === "icon")
    ).toBe(false);
    expect(
      renderer.root
        .findAllByType(Text)
        .filter((node) => typeof node.props.children === "string")
        .map((node) => node.props.children)
        .join("")
    ).toContain("Send\u00a0Request");

    act(() => {
      renderer.update(
        <TextRun
          value="Sending Request"
          leading={<Text>icon</Text>}
          leadingKey="sending"
          leadingGap={4}
          motionRecipe={motionRecipe}
          align="left"
          ready
        />
      );
    });

    expect(
      renderer.root.findAllByType(Text).some((node) => node.props.children === "icon")
    ).toBe(true);
    expect(
      renderer.root
        .findAllByType(Text)
        .filter((node) => typeof node.props.children === "string")
        .map((node) => node.props.children)
        .join("")
    ).toContain("Sending\u00a0Request");
  });

  test("RUN-ST-005 leading swaps do not stack generic layout motion", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <TextRun
          value="Send Request"
          leading={<Text>face</Text>}
          leadingKey="face"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    act(() => {
      renderer.update(
        <TextRun
          value="Sending Request"
          leading={<Text>spinner</Text>}
          leadingKey="spinner"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    const leadingWrapper = renderer.root.findAllByType(View).find((node) => {
      const styles = Array.isArray(node.props.style)
        ? node.props.style
        : [node.props.style];

      return (
        styles.some(
          (style) =>
            style?.alignItems === "center" &&
            style?.justifyContent === "center"
        ) &&
        node
          .findAllByType(Text)
          .some((text) => text.props.children === "spinner")
      );
    });

    expect(leadingWrapper).toBeDefined();
    expect(leadingWrapper?.props.layout).toBeUndefined();
  });

  test("RUN-ST-006 plain text keeps glyphs in the original row", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <TextRun
          value="Laminar"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    const nestedTextRows = renderer.root.findAllByType(View).filter((node) => {
      const style = node.props.style;

      return (
        !Array.isArray(style) &&
        style?.flexDirection === "row" &&
        style?.alignItems === "center"
      );
    });

    expect(nestedTextRows).toHaveLength(0);
  });

  test("RUN-ST-002 NumberRun preserves lead text and updates lanes", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <NumberRun
          value="$12"
          motionRecipe={motionRecipe}
          align="right"
        />
      );
    });

    expect(renderer.root.findAllByType(Text)[0].props.children).toBe("$");
    act(() => {
      renderer.update(
        <NumberRun
          value="$13"
          motionRecipe={motionRecipe}
          align="right"
        />
      );
    });
    expect(renderer.root.findAllByType(Text).length).toBeGreaterThan(2);
  });

  test("RUN-DT-001 SlotsRun renders lead and punctuation without slot reels", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="$1.2"
          motionRecipe={motionRecipe}
          align="center"
          fontSize={16}
        />
      );
    });
    const contents = renderer.root.findAllByType(Text).map((node) => node.props.children);

    expect(contents).toContain("$");
    expect(contents).toContain(".");
    expect(
      contents.some(
        (value) => typeof value === "string" && value.includes("\n")
      )
    ).toBe(false);
    expect(renderer.root.findAllByType(Text)).toHaveLength(26);
  });

  test("RUN-BVA-001 SlotsRun derives bounded height from font inputs", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="0"
          motionRecipe={motionRecipe}
          align="left"
          fontSize={1}
          textStyle={{ lineHeight: 8 }}
        />
      );
    });
    const probe = renderer.root
      .findAllByType(Text)
      .find((node) => node.props.children === "0");

    expect(probe).toBeDefined();
    expect(probe!.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ lineHeight: 12 })])
    );
  });

  test("RUN-ST-009 SlotsRun measures a missing font size before rendering reels", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun value="42" motionRecipe={motionRecipe} align="left" />
      );
    });

    const probe = renderer.root
      .findAllByType(Text)
      .find((node) => typeof node.props.onLayout === "function");
    expect(probe).toBeDefined();

    const onLayout = probe!.props.onLayout as (event: unknown) => void;
    const event = { nativeEvent: { layout: { height: 18.2 } } };
    act(() => {
      onLayout(event);
      onLayout(event);
    });

    expect(
      renderer.root
        .findAllByType(Text)
        .some((node) => StyleSheet.flatten(node.props.style)?.lineHeight === 19),
    ).toBe(true);
  });

  test("RUN-BVA-002 SlotsRun aligns prefixes and punctuation to the reel frame", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="$1,234"
          motionRecipe={motionRecipe}
          align="left"
          fontSize={40}
        />
      );
    });

    for (const value of ["$", ","] as const) {
      const glyph = renderer.root
        .findAllByType(Text)
        .find((node) => node.props.children === value);

      expect(glyph).toBeDefined();
      expect(StyleSheet.flatten(glyph!.parent?.props.style)).toMatchObject({
        height: 48,
      });
      expect(StyleSheet.flatten(glyph!.props.style)).toMatchObject({
        lineHeight: 48,
      });
    }
  });

  test("RUN-ST-003 SlotsRun drives changed digits and cleanup through recipe", () => {
    driveNumber.mockClear();
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="8"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    act(() => {
      renderer.update(
        <SlotsRun
          value="9"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    expect(driveNumber).toHaveBeenCalledWith(expect.any(Number));

    act(() => renderer.unmount());
    expect(driveNumber.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  test("RUN-ST-007 SlotsRun does not restart unchanged lanes on direction changes", () => {
    driveNumber.mockClear();
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="12"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    act(() => {
      renderer.update(
        <SlotsRun
          value="13"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    expect(driveNumber).toHaveBeenCalledTimes(1);

    act(() => {
      renderer.update(
        <SlotsRun
          value="12"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });
    expect(driveNumber).toHaveBeenCalledTimes(2);
  });

  test("RUN-ST-009 SlotsRun installs changed reel targets before paint", () => {
    driveNumber.mockClear();
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="$1,234"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    act(() => {
      renderer.update(
        <SlotsRun
          value="$12,345"
          motionRecipe={motionRecipe}
          align="left"
        />
      );
    });

    expect(driveNumber).toHaveBeenCalled();
  });

  test("RUN-REEL-003 eases the visible width into the parent while the row grows", () => {
    const element = (value: string, width: number) => (
      <SlotsRun
        value={value}
        motionRecipe={motionRecipe}
        align="center"
        fontSize={20}
        slotMode="reelStep"
        fitContentWidth={width}
      />
    );
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(element("$28", 180));
    });
    const viewport = renderer.root
      .findAllByType(View)
      .find((node) => typeof node.props.onLayout === "function");
    act(() =>
      viewport!.props.onLayout({ nativeEvent: { layout: { width: 200 } } })
    );
    driveLayout.mockClear();

    act(() => renderer.update(element("$288", 260)));

    // the row and its visible edges start together on one curve
    expect(driveLayout.mock.calls.map(([width]) => width)).toEqual([260, 200]);
  });

  test("RUN-REG-001 mounted reels restart from the value that the ticker showed", () => {
    const element = (
      value: string,
      fromValue?: string,
      handoff = 0,
      className?: string
    ) => (
      <SlotsRun
        className={className}
        value={value}
        fromValue={fromValue}
        handoff={handoff}
        motionRecipe={motionRecipe}
        align="left"
        fontSize={40}
      />
    );
    const readReelOffset = (root: TestRenderer.ReactTestInstance) =>
      root
        .findAllByType(View)
        .map((node) => StyleSheet.flatten(node.props.style)?.transform)
        .filter(Array.isArray)[0][0].translateY;
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(element("$9"));
    });
    driveNumber.mockClear();

    // the ticker already showed the final digit so nothing may roll
    act(() => renderer.update(element("$3", "$3", 1)));
    expect(driveNumber).not.toHaveBeenCalled();

    // change the class to draw the reel again because the mock is not reactive
    act(() => renderer.update(element("$4", "$3", 1, "amount")));
    expect(readReelOffset(renderer.root)).toBe(-3 * 48);
    expect(driveNumber).toHaveBeenCalledWith(4);
  });

  test("RUN-REEL-001 ReelStep animates symbol and digit lanes inside the fitted viewport", () => {
    driveNumber.mockClear();
    driveLayout.mockClear();
    let renderer!: TestRenderer.ReactTestRenderer;
    const renderReelStep = (value: string, fitContentWidth: number) => (
      <SlotsRun
        value={value}
        fromValue="$9,999.99"
        motionRecipe={motionRecipe}
        align="center"
        fontSize={40}
        textStyle={{ fontWeight: "700", letterSpacing: 1 }}
        className="amount"
        shadow={{ color: "black", size: 4 }}
        slotMode="reelStep"
        fitContentWidth={fitContentWidth}
      />
    );

    act(() => {
      renderer = TestRenderer.create(renderReelStep("$12,345.67", 400));
    });

    const viewport = renderer.root
      .findAllByType(View)
      .find((node) => typeof node.props.onLayout === "function");
    expect(viewport).toBeDefined();

    act(() => {
      viewport!.props.onLayout({ nativeEvent: { layout: { width: 200 } } });
    });
    // read the fitted style again because the reanimated mock is not reactive
    act(() => {
      renderer.update(renderReelStep("$12,345.67", 400));
    });

    const fittedRow = renderer.root.findAllByType(View).find((node) => {
      const style = StyleSheet.flatten(node.props.style);
      return style?.flexDirection === "row" && style?.alignSelf === "flex-start";
    });
    expect(fittedRow).toBeDefined();
    expect(StyleSheet.flatten(fittedRow!.props.style)?.transform).toEqual([
      { translateX: 0 },
      { scale: 0.5 },
    ]);

    const symbolStrip = renderer.root.findAll((node) =>
      node.props.pointerEvents === "none" &&
      typeof node.props.exiting === "function",
    )[0];
    expect(symbolStrip).toBeDefined();
    const exitAnimation = symbolStrip!.props.exiting();
    expect(exitAnimation.initialValues.transform[0].translateY).toBe(-48);
    expect(exitAnimation.animations.transform[0].translateY).toBe(0);

    act(() => {
      renderer.update(renderReelStep("$12345.89", 100));
    });

    expect(driveLayout).toHaveBeenCalledWith(100);
    expect(driveNumber).toHaveBeenCalled();

    act(() => {
      viewport!.props.onLayout({ nativeEvent: { layout: { width: 200 } } });
      viewport!.props.onLayout({ nativeEvent: { layout: { width: 0 } } });
    });
  });

  test("RUN-REEL-002 standard reels recenter after repeated forward and reverse wraps", () => {
    driveNumber.mockClear();
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <SlotsRun
          value="19"
          motionRecipe={motionRecipe}
          align="left"
          fontSize={24}
        />
      );
    });

    for (let value = 20; value <= 31; value += 1) {
      act(() => {
        renderer.update(
          <SlotsRun
            value={String(value)}
            motionRecipe={motionRecipe}
            align="left"
            fontSize={24}
          />
        );
      });
    }

    for (let value = 30; value >= 19; value -= 1) {
      act(() => {
        renderer.update(
          <SlotsRun
            value={String(value)}
            motionRecipe={motionRecipe}
            align="left"
            fontSize={24}
          />
        );
      });
    }

    expect(driveNumber).toHaveBeenCalled();
  });

  test("RUN-ST-008 TickerRun keeps pending values and moves stable lanes", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    const leading = <Text>up</Text>;

    act(() => {
      renderer = TestRenderer.create(
        <TickerRun
          value="$12.30"
          motionRecipe={motionRecipe}
          align="right"
          leading={leading}
          leadingKey="up"
        />
      );
    });

    act(() => {
      renderer.update(
        <TickerRun
          value="$12.40"
          motionRecipe={motionRecipe}
          align="right"
          leading={leading}
          leadingKey="up"
          ready={false}
        />
      );
    });

    expect(
      renderer.root.findAllByType(Text).some((node) => node.props.children === "3")
    ).toBe(true);
    expect(
      renderer.root.findAllByType(Text).some((node) => node.props.children === "4")
    ).toBe(false);

    act(() => {
      renderer.update(
        <TickerRun
          value="$12.40"
          motionRecipe={motionRecipe}
          align="right"
          leading={<Text>down</Text>}
          leadingKey="down"
          leadingGap={4}
        />
      );
    });

    const textValues = renderer.root.findAllByType(Text).map((node) => node.props.children);
    expect(textValues).toContain("down");
    expect(textValues).toContain("4");
    expect(
      renderer.root.findAllByType(View).some((node) => node.props.layout === motionRecipe.layoutTransition)
    ).toBe(true);
  });

  test("RUN-PERF-001 SlotsRun reuses reels across equivalent style objects", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    const renderSlots = (fontSize: number) => (
      <SlotsRun
        value="12"
        motionRecipe={motionRecipe}
        align="left"
        textStyle={{
          fontSize,
          fontVariant: ["tabular-nums"],
        }}
      />
    );

    act(() => {
      renderer = TestRenderer.create(renderSlots(20));
    });
    act(() => {
      renderer.update(renderSlots(20));
    });
    act(() => {
      renderer.update(renderSlots(24));
    });

    expect(renderer.root.findAllByType(Text)).toHaveLength(24);
  });
});
