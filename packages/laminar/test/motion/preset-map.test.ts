import {
  MOTION_PRESETS,
  resolveMotionRecipe,
} from "../../src/motion/preset-map";

describe("motion recipe resolution", () => {
  test.each([
    ["MP-EP-001 default", "default", 380],
    ["MP-EP-002 smooth", "smooth", 400],
    ["MP-EP-003 snappy", "snappy", 350],
    ["MP-EP-004 bouncy", "bouncy", 500],
    ["MP-EP-006 step", "step", 175],
    ["MP-EP-005 ticker", "ticker", 300],
  ] as const)("%s resolves documented preset duration", (_id, preset, duration) => {
    expect(resolveMotionRecipe(preset).durationMs).toBe(duration);
  });

  test("MP-BVA-001 accepts a zero duration override without falling back", () => {
    expect(resolveMotionRecipe("default", 0).durationMs).toBe(0);
  });

  test("MP-BVA-002 preserves an explicit fractional millisecond override", () => {
    expect(resolveMotionRecipe("snappy", 16.5).durationMs).toBe(16.5);
  });

  test.each(["default", "smooth", "snappy", "bouncy", "step", "ticker"] as const)(
    "MP-DT-001 %s supplies every motion contract member",
    (preset) => {
      const recipe = resolveMotionRecipe(preset, 120);

      expect(recipe.layoutTransition).toBeDefined();
      expect(typeof recipe.enterTransition).toBe("function");
      expect(typeof recipe.exitTransition).toBe("function");
      expect(typeof recipe.driveNumber).toBe("function");
      expect(recipe.driveNumber(42)).toBeDefined();
      expect(recipe.driveLayout(42)).toBeDefined();
    }
  );

  test("MP-DT-002 timing enter and exit transitions invert opacity", () => {
    const recipe = resolveMotionRecipe("default", 100);

    expect(recipe.enterTransition({} as never)).toMatchObject({
      initialValues: { opacity: 0 },
      animations: { opacity: expect.anything() },
    });
    expect(recipe.exitTransition({} as never)).toMatchObject({
      initialValues: { opacity: 1 },
      animations: { opacity: expect.anything() },
    });
  });

  test("MP-REG-001 preset catalogue remains complete and bounded", () => {
    expect(Object.keys(MOTION_PRESETS).sort()).toEqual([
      "bouncy",
      "default",
      "smooth",
      "snappy",
      "step",
      "ticker",
    ]);

    for (const preset of Object.values(MOTION_PRESETS)) {
      expect(preset.duration).toBeGreaterThan(0);
      if ("bounce" in preset) {
        expect(preset.bounce).toBeGreaterThanOrEqual(0);
        expect(preset.bounce).toBeLessThanOrEqual(1);
      }
    }
  });

  test("MP-DT-003 step drives lanes, digits and row width on one spring", () => {
    const { LinearTransition } = jest.requireMock("react-native-reanimated") as {
      LinearTransition: Record<string, jest.Mock>;
    };
    LinearTransition.stiffness.mockClear();
    LinearTransition.damping.mockClear();
    const recipe = resolveMotionRecipe("step", 174);
    const { config } = recipe.driveNumber(1) as unknown as {
      config: { stiffness: number; damping: number; mass: number };
    };

    expect(recipe.driveLayout(1)).toEqual(recipe.driveNumber(1));
    expect(LinearTransition.stiffness).toHaveBeenCalledWith(config.stiffness);
    expect(LinearTransition.damping).toHaveBeenCalledWith(config.damping);
    // critical damping reaches the target without a bounce
    expect(config.damping).toBeCloseTo(
      2 * Math.sqrt(config.stiffness * config.mass)
    );
  });

  test("MP-DT-004 step travel matches the measured reference frames", () => {
    const { config } = resolveMotionRecipe("step").driveNumber(1) as unknown as {
      config: { stiffness: number };
    };
    const frequency = Math.sqrt(config.stiffness);
    const measured = [0.07, 0.29, 0.51, 0.67, 0.8, 0.87, 0.93, 0.96];

    measured.forEach((progress, frame) => {
      // the first captured frame lands within one display refresh
      const phase = (frequency * (frame + 0.7)) / 60;
      expect(
        Math.abs(1 - (1 + phase) * Math.exp(-phase) - progress)
      ).toBeLessThan(0.02);
    });
  });

  test("MP-ST-001 shares equal recipes and bounds the cache", () => {
    const first = resolveMotionRecipe("snappy", 90);

    expect(resolveMotionRecipe("snappy", 90)).toBe(first);
    expect(resolveMotionRecipe("snappy", 90, true)).not.toBe(first);

    for (let duration = 0; duration < 40; duration += 1) {
      resolveMotionRecipe("smooth", 1000 + duration);
    }
    expect(resolveMotionRecipe("snappy", 90)).not.toBe(first);
  });
});
