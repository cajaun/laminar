import { StyleSheet, type StyleProp } from "react-native";
import { isEqualToDepth } from "../model/equality";
import { useCommitted } from "./use-committed";

// style values such as shadow offsets and transforms nest at most three levels
const STYLE_DEPTH = 4;

// keep one style identity while inline styles describe the same result
// return the original style so reanimated can still find animated layers
export const useStableStyle = <T>(style: StyleProp<T>): StyleProp<T> =>
  useCommitted<{ readonly style: StyleProp<T> }>((committed) =>
    committed !== undefined &&
    (committed.style === style ||
      isEqualToDepth(
        StyleSheet.flatten(committed.style),
        StyleSheet.flatten(style),
        STYLE_DEPTH
      ))
      ? committed
      : { style }
  ).style;
