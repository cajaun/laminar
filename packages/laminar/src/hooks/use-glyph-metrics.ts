import { useCallback, useLayoutEffect, useRef, useState } from "react";

type GlyphWidths = Readonly<Record<string, number>>;

type GlyphMetrics = {
  readonly styleKey: string;
  readonly widths: GlyphWidths;
};

const EMPTY_WIDTHS: GlyphWidths = {};

const hasEveryWidth = (keys: readonly string[], widths: GlyphWidths) =>
  keys.every((key) => widths[key] !== undefined);

// learn each glyph width once per text style and publish complete sets
export const useGlyphMetrics = (keys: readonly string[], styleKey: string) => {
  const [metrics, setMetrics] = useState<GlyphMetrics>({
    styleKey,
    widths: EMPTY_WIDTHS,
  });
  const activeRef = useRef({ keys, styleKey });
  const collectedRef = useRef<GlyphMetrics>(metrics);

  useLayoutEffect(() => {
    activeRef.current = { keys, styleKey };
  }, [keys, styleKey]);

  const captureWidth = useCallback(
    (key: string, width: number) => {
      const active = activeRef.current;
      // ignore probes that belong to a replaced text style
      if (active.styleKey !== styleKey) return;

      const collected =
        collectedRef.current.styleKey === styleKey
          ? collectedRef.current.widths
          : EMPTY_WIDTHS;
      if (collected[key] === width) return;

      const widths = { ...collected, [key]: width };
      collectedRef.current = { styleKey, widths };

      if (hasEveryWidth(active.keys, widths)) {
        setMetrics(collectedRef.current);
      }
    },
    [styleKey]
  );

  const widths =
    metrics.styleKey === styleKey ? metrics.widths : EMPTY_WIDTHS;

  return { widths, isReady: hasEveryWidth(keys, widths), captureWidth };
};
