import React from "react";
import { Text, View } from "react-native";
import * as Reanimated from "react-native-reanimated";
import TestRenderer, { act } from "react-test-renderer";
import { Laminar, type LaminarProps } from "../../src";

const mount = (element: React.ReactElement) => {
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(element);
  });
  return renderer;
};

const update = (
  renderer: TestRenderer.ReactTestRenderer,
  element: React.ReactElement
) => act(() => renderer.update(element));

const countProp = (renderer: TestRenderer.ReactTestRenderer, prop: string) =>
  [
    ...renderer.root.findAllByType(View),
    ...renderer.root.findAllByType(Text),
  ].filter((node) => node.props[prop] !== undefined).length;

// report a fixed layout from every node that listens for one
const flushLayout = (renderer: TestRenderer.ReactTestRenderer, width = 10) =>
  act(() => {
    renderer.root
      .findAll(
        (node) =>
          typeof node.type === "string" &&
          typeof node.props.onLayout === "function"
      )
      .forEach((node) =>
        node.props.onLayout({ nativeEvent: { layout: { width, height: 20 } } })
      );
  });

const numericModes: readonly [string, Partial<LaminarProps>][] = [
  ["text", { variant: "text" }],
  ["number", { variant: "number" }],
  ["ticker", { variant: "number", numberMode: "ticker" }],
  ["slots", { variant: "slots" }],
  ["reelStep", { variant: "slots", slotMode: "reelStep" }],
  ["input", { variant: "slots", slotMode: "input" }],
];

describe("render contracts", () => {
  test.each(numericModes)(
    "RC-ST-001 %s animates the same lanes in strict mode",
    (_name, props) => {
      const run = (Wrapper: React.ElementType) => {
        const element = (text: string) => (
          <Wrapper>
            <Laminar text={text} fontSize={20} autoSize={false} {...props} />
          </Wrapper>
        );
        const renderer = mount(element("$99"));
        flushLayout(renderer);
        update(renderer, element("$1,000"));
        // fitted modes wait for the glyphs they have not measured
        if (props.slotMode) flushLayout(renderer);
        const counts = {
          entering: countProp(renderer, "entering"),
          layout: countProp(renderer, "layout"),
        };
        act(() => renderer.unmount());
        return counts;
      };

      const plain = run(React.Fragment);
      expect(plain.entering).toBeGreaterThan(0);
      expect(plain.layout).toBeGreaterThan(0);
      expect(run(React.StrictMode)).toEqual(plain);
    }
  );

  test.each([
    ["RC-ST-002 a standard reel", "standard", "7"],
    ["RC-ST-003 a rising reel", "reelStep", "17"],
  ] as const)("%s returns to its digit after a hidden screen", (_name, slotMode, text) => {
    const values = new Set<{ value: unknown }>();
    const useSharedValue = Reanimated.useSharedValue as unknown as jest.Mock;
    const original = useSharedValue.getMockImplementation()!;
    useSharedValue.mockImplementation((initial: unknown) => {
      const shared = original(initial);
      values.add(shared);
      return shared;
    });
    const element = (mode: "visible" | "hidden") => (
      <React.Activity mode={mode}>
        <Laminar
          text={text}
          variant="slots"
          slotMode={slotMode}
          fontSize={20}
          autoSize={false}
        />
      </React.Activity>
    );

    const renderer = mount(element("visible"));
    const settled = [...values].map((shared) => shared.value);
    update(renderer, element("hidden"));
    update(renderer, element("visible"));

    // unwrap animation objects because the mock never finishes them
    const targets = [...values].map(({ value }) =>
      typeof value === "object" && value !== null && "toValue" in value
        ? value.toValue
        : value
    );
    expect(targets).toEqual(settled);
    useSharedValue.mockImplementation(original);
  });

  test.each(numericModes)("RC-A11Y-001 %s speaks one value", (_name, props) => {
    const renderer = mount(<Laminar text="$1,284" fontSize={20} {...props} />);
    const labels = renderer.root
      .findAllByType(View)
      .filter((node) => node.props.accessibilityLabel !== undefined);

    expect(labels).toHaveLength(1);
    expect(labels[0].props).toMatchObject({
      accessible: true,
      accessibilityLabel: "$1,284",
    });

    // every glyph sits below a hidden view
    for (const text of renderer.root.findAllByType(Text)) {
      let node: TestRenderer.ReactTestInstance | null = text;
      while (node && !node.props.accessibilityElementsHidden) node = node.parent;
      expect(node).not.toBeNull();
    }
  });

  test.each(numericModes)("RC-LEAD-001 %s mounts leading content once", (_name, props) => {
    const onMount = jest.fn();
    const Spinner = () => {
      React.useEffect(onMount, []);
      return <Text>spinner</Text>;
    };
    const renderer = mount(
      <Laminar text="$12" fontSize={20} leading={<Spinner />} {...props} />
    );
    flushLayout(renderer);

    expect(onMount).toHaveBeenCalledTimes(1);
  });

  test.each(numericModes)("RC-LEAD-002 %s gives leading content an exit", (_name, props) => {
    const renderer = mount(
      <Laminar text="$12" fontSize={20} leading={<Text>coin</Text>} {...props} />
    );
    const wrapper = renderer.root
      .findAllByType(View)
      .filter((node) => typeof node.props.exiting === "function")
      .find((node) =>
        node.findAllByType(Text).some((text) => text.props.children === "coin")
      );

    expect(wrapper).toBeDefined();
  });

  test.each(numericModes)("RC-DT-001 %s measures with the visible class name", (_name, props) => {
    const renderer = mount(<Laminar text="$12" className="text-4xl" {...props} />);

    expect(
      renderer.root
        .findAllByType(Text)
        .every((node) => node.props.className === "text-4xl")
    ).toBe(true);
  });

  test("RC-EP-001 keycap emoji stays text in every numeric mode", () => {
    for (const [, props] of numericModes) {
      const renderer = mount(
        <Laminar text={"5\uFE0F\u20E3 12"} fontSize={20} autoSize={false} {...props} />
      );
      const contents = renderer.root
        .findAllByType(Text)
        .map((node) => node.props.children);

      expect(contents.some((value) => Number.isNaN(value))).toBe(false);
      act(() => renderer.unmount());
    }
  });

  test.each(numericModes)("RC-PERF-001 %s skips lanes for equal inline styles", (_name, props) => {
    const element = () => (
      <Laminar
        text="$1,284.50"
        autoSize={false}
        shadow={{ color: "#000", size: 4 }}
        style={{ fontSize: 20, fontVariant: ["tabular-nums"] }}
        {...props}
      />
    );
    const renderer = mount(element());
    flushLayout(renderer);
    const before = renderer.root.findAllByType(Text).map((node) => node.props);
    update(renderer, element());
    const after = renderer.root.findAllByType(Text).map((node) => node.props);

    expect(after).toHaveLength(before.length);
    expect(after.every((next, index) => next === before[index])).toBe(true);
  });

  test("RC-PERF-002 direction changes render only the changed digit", () => {
    const element = (text: string) => (
      <Laminar text={text} variant="number" fontSize={20} autoSize={false} />
    );
    const renderer = mount(element("1005"));
    update(renderer, element("1006"));
    update(renderer, element("1007"));
    const before = renderer.root.findAllByType(Text).map((node) => node.props);
    update(renderer, element("1006"));
    const after = renderer.root.findAllByType(Text).map((node) => node.props);

    // each lane owns one width probe and one visible token
    expect(after.filter((next, index) => next !== before[index])).toHaveLength(2);
  });

  test.each([
    // the first reel step digit always reuses the zero width
    ["reelStep", "$5,324"],
    ["input", "$4,321"],
  ] as const)(
    "RC-PERF-003 %s shows known glyphs in one commit",
    (slotMode, next) => {
      const onRender = jest.fn();
      const element = (text: string) => (
        <React.Profiler id="laminar" onRender={onRender}>
          <Laminar text={text} variant="slots" slotMode={slotMode} fontSize={20} />
        </React.Profiler>
      );
      const renderer = mount(element("$1,234"));
      flushLayout(renderer);
      onRender.mockClear();
      update(renderer, element(next));
      flushLayout(renderer);

      expect(onRender).toHaveBeenCalledTimes(1);
    }
  );

  test("RC-PERF-004 a standard digit mounts one short wheel", () => {
    const renderer = mount(
      <Laminar text="0" variant="slots" fontSize={20} autoSize={false} />
    );

    // eleven wheel rows and one width probe
    expect(renderer.root.findAllByType(Text)).toHaveLength(12);
  });

  test("RC-LAYOUT-001 every slot digit keeps its layout motion through fast resizes", () => {
    const element = (text: string) => (
      <Laminar text={text} variant="slots" fontSize={20} />
    );
    const renderer = mount(element("$12,345"));

    for (const [text, digits] of [["$1,089", 4], ["$980", 3], ["$1,234", 4]] as const) {
      update(renderer, element(text));
      const reels = renderer.root
        .findAllByType(View)
        .filter(
          (node) =>
            typeof node.props.exiting === "function" &&
            node.findAllByType(Text).length === 12
        );

      expect(reels).toHaveLength(digits);
      expect(reels.every((node) => node.props.layout !== undefined)).toBe(true);
    }
  });

  test.each(numericModes.filter(([, props]) => !props.slotMode))(
    "RC-LAYOUT-002 %s keeps a fixed shell flat",
    (_name, props) => {
      const renderer = mount(
        <Laminar text="$12" fontSize={20} autoSize={false} align="center" {...props} />
      );
      const [shell, viewport] = renderer.root.findAllByType(View);

      for (const node of [shell, viewport]) {
        expect(
          Object.keys(node.props).filter((key) => node.props[key] !== undefined).sort()
        ).toEqual(["children", "style"]);
      }
    }
  );

  test.each(["reelStep", "input"] as const)(
    "RC-REG-001 %s digits rise into view without a fade",
    (slotMode) => {
      const element = (text: string) => (
        <Laminar text={text} variant="slots" slotMode={slotMode} fontSize={20} locale="en-US" />
      );
      const renderer = mount(element("$888"));
      flushLayout(renderer);
      update(renderer, element("$8,888"));
      flushLayout(renderer);
      const fading = renderer.root
        .findAllByType(View)
        .filter((node) => typeof node.props.entering === "function");

      // only the new separator fades
      expect(fading).toHaveLength(1);
      expect(
        fading[0].findAllByType(Text).some((node) => node.props.children === ",")
      ).toBe(true);
    }
  );
});
