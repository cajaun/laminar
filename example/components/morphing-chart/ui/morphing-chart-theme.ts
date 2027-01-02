import { useColorScheme } from "react-native";

export type FluxTheme = {
  readonly isDark: boolean;
  readonly background: string;
  readonly section: string;
  readonly primary: string;
  readonly secondary: string;
  readonly divider: string;
  readonly headerHandle: string;
  readonly favorite: string;
  readonly icon: string;
  readonly selectedRange: string;
  readonly selectedLabel: string;
  readonly cursorSurface: string;
  readonly cursorGuide: string;
  readonly cursorShadow: string;
  readonly cursorOuter: string;
  readonly cursorInner: string;
  readonly chartLine: string;
  readonly chartFutureLine: string;
  readonly chartDivider: string;
};

const lightTheme: FluxTheme = {
  isDark: false,
  background: "#FFFFFF",
  section: "#F7F8FA",
  primary: "#1E1E1E",
  secondary: "#999999",
  divider: "#F3F3F3",
  headerHandle: "#E4E7EB",
  favorite: "#E2E5E9",
  icon: "#ABABAB",
  selectedRange: "#D9D9D9",
  selectedLabel: "#000000",
  cursorSurface: "#F7F8FA",
  cursorGuide: "#F7F8FA",
  cursorShadow: "rgba(0, 0, 0, 0.14)",
  cursorOuter: "#FFFFFF",
  cursorInner: "#000000",
  chartLine: "#000000",
  chartFutureLine: "#F5F5F5",
  chartDivider: "#F3F3F3",
};

const darkTheme: FluxTheme = {
  isDark: true,
  background: "#000000",
  section: "#191919",
  primary: "#F5F5F5",
  secondary: "#98989D",
  divider: "#2C2C2E",
  headerHandle: "#3A3A3C",
  favorite: "#4A4A4C",
  icon: "#98989D",
  selectedRange: "#191919",
  selectedLabel: "#F5F5F5",
  cursorSurface: "#191919",
  cursorGuide: "#3A3A3C",
  cursorShadow: "rgba(0, 0, 0, 0.6)",
  cursorOuter: "#191919",
  cursorInner: "#F5F5F5",
  chartLine: "#F5F5F5",
  chartFutureLine: "#1A1A1A",
  chartDivider: "#2C2C2E",
};

export function useMorphingChartTheme() {
  return useColorScheme() === "dark" ? darkTheme : lightTheme;
}
