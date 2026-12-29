import { useMemo, type ReactNode } from "react";
import {
  normalizeDisplayUnit,
  splitDisplayUnits,
} from "../model/display-units";
import { reconcileTextGlyphKeys } from "../model/text-keys";
import type { GlyphToken } from "../types";
import { useCommitted } from "./use-committed";

type TextGlyphLedger = {
  readonly value: string;
  readonly units: readonly string[];
  readonly glyphKeys: readonly string[];
  readonly nextSeed: number;
};

// build text glyphs and add a keyed leading token
export const useTextGlyphs = (
  value: string,
  namespace: string,
  leading?: ReactNode,
  leadingKey?: string | number
): readonly GlyphToken[] => {
  // reconcile text separately from leading content
  const { units, glyphKeys } = useCommitted<TextGlyphLedger>((committed) => {
    if (committed?.value === value) return committed;

    const nextUnits = splitDisplayUnits(value);

    // keep ids stable so unchanged glyphs remain mounted
    return {
      value,
      units: nextUnits,
      ...reconcileTextGlyphKeys(
        committed?.units ?? [],
        nextUnits,
        committed?.glyphKeys ?? [],
        committed?.nextSeed ?? 0,
        namespace
      ),
    };
  });

  // normalize spaces before adding leading content
  return useMemo(() => {
    const textGlyphs = units.map((unit, index) => ({
      id: glyphKeys[index],
      kind: "text" as const,
      value: normalizeDisplayUnit(unit),
    }));

    if (!leading) {
      return textGlyphs;
    }

    return [
      {
        id: `${namespace}:leading:${String(leadingKey ?? "default")}`,
        kind: "element" as const,
        element: leading,
      },
      ...textGlyphs,
    ];
  }, [glyphKeys, leading, leadingKey, namespace, units]);
};
