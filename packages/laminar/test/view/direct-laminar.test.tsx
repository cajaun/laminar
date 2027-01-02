import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAnimatedReaction, withSpring } from "react-native-reanimated";
import TestRenderer, { act } from "react-test-renderer";
import { Laminar } from "../../src";

type Renderer = TestRenderer.ReactTestRenderer;

const mount = (element: React.ReactElement) => {
  let renderer!: Renderer;
  act(() => {
    renderer = TestRenderer.create(element);
  });
  return renderer;
};

// give every glyph one width so lanes can replace the plain text
const measure = (renderer: Renderer) => {
  const probes = renderer.root
    .findAllByType(Text)
    .filter((node) => typeof node.props.onLayout === "function");
  act(() => {
    probes.forEach((node) =>
      node.props.onLayout({ nativeEvent: { layout: { width: 10 } } })
    );
  });
};

const readLaneWidths = (renderer: Renderer) =>
  renderer.root.findAllByType(View).flatMap((node) => {
    const style = StyleSheet.flatten(node.props.style);
    return style?.opacity !== undefined && typeof style.width === "number"
      ? [style.width]
      : [];
  });

const element = (props: Partial<React.ComponentProps<typeof Laminar>> = {}) => (
  <Laminar text="0%" variant="slots" slotMode="direct" animationPreset="step" fontSize={20} {...props} />
);

describe("direct slots", () => {
  const spring = jest.mocked(withSpring).getMockImplementation();

  afterEach(() => {
    jest.mocked(withSpring).mockImplementation(spring!);
  });

  test("DS-ST-001 shows plain text until glyph widths are known", () => {
    const renderer = mount(element());
    const hasPlainText = () =>
      renderer.root
        .findAllByType(Text)
        .some((node) => node.props.children === "0%");

    expect(hasPlainText()).toBe(true);
    measure(renderer);
    expect(hasPlainText()).toBe(false);
    expect(readLaneWidths(renderer)).toEqual([10, 10]);
  });

  test("DS-ST-002 adds new digits between the kept digit and the suffix", () => {
    const renderer = mount(element({ leading: <View />, shadow: true }));
    measure(renderer);
    // settle springs at once because the mock has no frames
    jest.mocked(withSpring).mockImplementation(((value: number) => value) as never);
    act(() => renderer.update(element({ text: "4.48%" })));

    // the kept lanes hold their width while the joining lanes start with none
    expect(readLaneWidths(renderer)).toEqual([10, 0, 0, 0, 10]);
    measure(renderer);
    act(() => renderer.update(element({ text: "4.48%", color: "red" })));
    expect(readLaneWidths(renderer)).toEqual([10, 10, 10, 10, 10]);
    expect(
      renderer.root.findAllByProps({ accessibilityLabel: "4.48%" }).length
    ).toBeGreaterThan(0);
  });

  test("DS-ST-003 follows an index without a second renderer", () => {
    const index = { value: 1 } as never;
    const renderer = mount(element());
    measure(renderer);
    jest.mocked(useAnimatedReaction).mockClear();
    act(() =>
      renderer.update(
        element({ animatedText: { index, values: ["0%", "7%"] } })
      )
    );

    const [prepare, react] = jest.mocked(useAnimatedReaction).mock.calls[0];
    const sample = (prepare as () => number)();
    expect(sample).toBe(7);
    (react as (next: number, previous: number) => void)(sample, 0);
    act(() => renderer.update(element({ text: "7%", color: "red" })));
    expect(readLaneWidths(renderer)).toEqual([10, 10]);
  });

  test("DS-REG-001 opens a lane to the width of its next digit at once", () => {
    const widthsByGlyph: Record<string, number> = { "1": 6 };
    const renderer = mount(element({ text: "1%" }));
    act(() => {
      renderer.root
        .findAllByType(Text)
        .filter((node) => typeof node.props.onLayout === "function")
        .forEach((node) =>
          node.props.onLayout({
            nativeEvent: {
              layout: { width: widthsByGlyph[node.props.children] ?? 10 },
            },
          })
        );
    });
    expect(readLaneWidths(renderer)).toEqual([6, 10]);

    jest.mocked(withSpring).mockClear();
    act(() => renderer.update(element({ text: "2%" })));

    // the width follows its target instead of the digits that pass by
    const targets = jest.mocked(withSpring).mock.calls;
    const [roll] = targets.find(([value]) => value === 2)!;
    const [width, widthConfig] = targets.find(([value]) => value === 10)!;
    const rollConfig = targets.find(([value]) => value === 2)![1];
    expect([roll, width]).toEqual([2, 10]);
    expect((widthConfig as { stiffness?: number }).stiffness ?? 0).toBeGreaterThan(
      (rollConfig as { stiffness?: number }).stiffness ?? 0
    );
  });

  test("DS-BVA-001 scales the line box with the system text unless disabled", () => {
    const readHeight = (allowFontScaling: boolean) => {
      const renderer = mount(
        element({ allowFontScaling, style: { lineHeight: 30 } })
      );
      measure(renderer);
      const lane = renderer.root.findAllByType(View).find((node) => {
        const style = StyleSheet.flatten(node.props.style);
        return style?.opacity !== undefined && style.height !== undefined;
      });
      return StyleSheet.flatten(lane!.props.style).height;
    };

    // the test window reports a text scale of two
    expect(readHeight(false)).toBe(30);
    expect(readHeight(true)).toBe(60);
  });
});
