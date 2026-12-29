import { useMemo } from "react";
import type { LaminarShadow } from "../types";

// keep inline shadow options from rendering every slot lane
export const useStableShadow = (shadow: LaminarShadow): LaminarShadow => {
  const isEnabled = Boolean(shadow);
  const { color, size } = typeof shadow === "object" && shadow ? shadow : {};

  return useMemo(
    () => (isEnabled ? { color, size } : false),
    [color, isEnabled, size]
  );
};
