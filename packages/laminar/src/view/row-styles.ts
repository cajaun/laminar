import type { ViewStyle } from "react-native";
import type { LaminarAlign } from "../types";

export const rowStyle = {
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-start",
} as const;

export const rowAlignStyles: Readonly<Record<LaminarAlign, ViewStyle>> = {
  left: { alignSelf: "flex-start" },
  center: { alignSelf: "center" },
  right: { alignSelf: "flex-end" },
};

export const contentAlignStyles: Readonly<Record<LaminarAlign, ViewStyle>> = {
  left: { alignItems: "flex-start" },
  center: { alignItems: "center" },
  right: { alignItems: "flex-end" },
};

export const getLaneSpacingStyle = (isLast: boolean, laneSpacing: number) =>
  !isLast && laneSpacing !== 0 ? { marginRight: laneSpacing } : undefined;
