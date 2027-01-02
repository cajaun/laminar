import type { RangeType } from "@/components/morphing-chart/data/chart-data";

export const CHART_COLOR = "#000000";
export const FUTURE_LINE_COLOR = "#F5F5F5";
export const REFERENCE_GREEN = "#00CA47";
export const REFERENCE_GRAY = "#ABABAB";

export const REFERENCE_GRAPH_EXTENT: Record<RangeType, number> = {
  "1H": 1040 / 1170,
  "1D": 992 / 1170,
  "1W": 1,
  "1M": 1,
  "1Y": 1,
};

export const CURSOR_FADE_DURATION = 250;
export const CURSOR_SCALE_IN_DURATION = 200;
export const CURSOR_SCALE_OUT_DURATION = 100;
export const CHART_MORPH_DURATION = 250;
export const CURSOR_SCALE_START = 0;

// one pulse grows from the live dot and rests until the next one
export const LIVE_PULSE_DURATION = 1350;
export const LIVE_PULSE_REST = 1600;
// wait for the line to approach the dot before it pops in
export const LIVE_DOT_DELAY = 80;
export const LIVE_DOT_DURATION = 80;

export const READOUT_ROLL_DURATION = 310;
// let the press roll finish before the readout follows the finger
export const PRESS_ROLL_DURATION = READOUT_ROLL_DURATION;
export const TREND_ARROW_DURATION = 250;
export const TREND_COLOR_DURATION = 400;
