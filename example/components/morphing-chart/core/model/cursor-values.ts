import type { RangeMeta } from "@/components/morphing-chart/data/chart-data";
import type { CursorPoint } from "@/components/morphing-chart/core/types";

// round to cents so the last sample equals the live price
const toCents = (value: number) => Math.round(value * 100) / 100;

// read the price from the same sample that places the cursor on the line
export function getCursorDisplayValue(
  meta: RangeMeta,
  cursor: CursorPoint | null,
) {
  if (!cursor) return meta.totalValue;

  return toCents(meta.zeroPrice + cursor.value * meta.pricePerUnit);
}

// compare a scrubbed price with the open and keep the range change at rest
export function getCursorDisplayPercent(meta: RangeMeta, displayValue: number) {
  if (displayValue === meta.totalValue) return meta.percentChange;

  return ((displayValue - meta.openPrice) / meta.openPrice) * 100;
}
