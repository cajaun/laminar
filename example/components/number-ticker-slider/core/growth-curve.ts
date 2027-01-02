import { ANNUAL_RATE, PROJECTION_YEARS } from "@/components/morph-demo/demo-data";

// place the starting deposit near the bottom of the chart
const START_RATIO = 0.822;
const LINE_SEGMENTS = 60;
const TOTAL_GROWTH = (1 + ANNUAL_RATE) ** PROJECTION_YEARS - 1;

// read the height of compound growth from zero at the start to one at the end
export function getGrowthY(progress: number, height: number) {
  "worklet";

  const growth =
    ((1 + ANNUAL_RATE) ** (PROJECTION_YEARS * progress) - 1) / TOTAL_GROWTH;

  return height * START_RATIO * (1 - growth);
}

export function createGrowthLine(width: number, height: number) {
  return Array.from({ length: LINE_SEGMENTS + 1 }, (_, index) => {
    const progress = index / LINE_SEGMENTS;

    return `${index === 0 ? "M" : "L"} ${progress * width} ${getGrowthY(progress, height)}`;
  }).join(" ");
}
