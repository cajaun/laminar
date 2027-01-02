jest.mock("react-native-reanimated", () => {
  const React = require("react");
  const ReactNative = require("react-native");
  const easing = Object.assign((value: number) => value, {
    factory: () => (value: number) => value,
  });
  const layoutTransition: {
    duration: jest.Mock;
    easing: jest.Mock;
    springify: jest.Mock;
    mass: jest.Mock;
    stiffness: jest.Mock;
    damping: jest.Mock;
  } = {
    duration: jest.fn(),
    easing: jest.fn(),
    springify: jest.fn(),
    mass: jest.fn(),
    stiffness: jest.fn(),
    damping: jest.fn(),
  };
  for (const method of Object.values(layoutTransition)) {
    method.mockImplementation(() => layoutTransition);
  }

  return {
    __esModule: true,
    default: {
      View: ReactNative.View,
      Text: ReactNative.Text,
    },
    Easing: {
      bezier: jest.fn(() => easing),
    },
    LinearTransition: layoutTransition,
    createAnimatedComponent: jest.fn((component: unknown) => component),
    useAnimatedReaction: jest.fn(),
    useAnimatedProps: jest.fn((factory: () => unknown) => factory()),
    useAnimatedStyle: jest.fn((factory: () => unknown) => factory()),
    useSharedValue: jest.fn((value: unknown) =>
      React.useRef({ value }).current
    ),
    withSpring: jest.fn((toValue: number, config: unknown) => ({
      type: "spring",
      toValue,
      config,
    })),
    withTiming: jest.fn((toValue: number, config: unknown) => ({
      type: "timing",
      toValue,
      config,
    })),
  };
});

jest.mock("react-native-worklets", () => ({
  createSerializable: jest.fn((value: unknown) => value),
  isSerializableRef: jest.fn(() => false),
  runOnJS: jest.fn((callback: (...args: unknown[]) => unknown) => callback),
  runOnUI: jest.fn((callback: (...args: unknown[]) => unknown) => callback),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;
