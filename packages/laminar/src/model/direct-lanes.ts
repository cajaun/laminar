import {
  findNumericLeadLength,
  isAsciiDigit,
  splitDisplayUnits,
} from "./display-units";

export type DirectLane = {
  readonly key: string;
  // symbols keep one glyph while digits roll
  readonly symbol?: string;
  // sort lanes from left to right around the decimal point
  readonly order: number;
};

// map each visible lane to its digit or to zero for a symbol
export type DirectFrame = ReadonlyMap<string, number>;

export type DirectSample = {
  readonly lanes: readonly DirectLane[];
  readonly frame: DirectFrame;
};

// mark a lane that the value does not show
export const ABSENT = -1;

const LEAD_ORDER = -1_000;
const TAIL_ORDER = 1_000;

// name lanes by their distance from the decimal point so digits keep their place
export const readDirectValue = (value: string): DirectSample => {
  const units = splitDisplayUnits(value);
  const leadLength = findNumericLeadLength(units);
  const digitIndexes = units.flatMap((unit, index) =>
    index >= leadLength && isAsciiDigit(unit) ? [index] : []
  );
  const end = digitIndexes.length
    ? digitIndexes[digitIndexes.length - 1] + 1
    : leadLength;
  const pointIndex = units.lastIndexOf(".", end - 1);
  const point = pointIndex >= leadLength ? pointIndex : end;
  let place = digitIndexes.filter((index) => index < point).length;
  const lanes: DirectLane[] = [];
  const frame = new Map<string, number>();
  const add = (lane: DirectLane, digit: number) => {
    lanes.push(lane);
    frame.set(lane.key, digit);
  };

  units.forEach((unit, index) => {
    const isDigit = index >= leadLength && isAsciiDigit(unit);

    if (index < leadLength) {
      add({ key: `lead:${index}:${unit}`, symbol: unit, order: LEAD_ORDER + index }, 0);
    } else if (index >= end) {
      add(
        { key: `tail:${index - end}:${unit}`, symbol: unit, order: TAIL_ORDER + index - end },
        0
      );
    } else if (index < point && isDigit) {
      place -= 1;
      add({ key: `integer:${place}`, order: -2 * place - 2 }, Number(unit));
    } else if (index < point) {
      add({ key: `group:${place}:${unit}`, symbol: unit, order: -2 * place - 1 }, 0);
    } else if (index === point) {
      add({ key: "point", symbol: unit, order: 0 }, 0);
    } else {
      const fraction = index - point;
      add(
        isDigit
          ? { key: `fraction:${fraction}`, order: fraction }
          : { key: `fraction:${fraction}:${unit}`, symbol: unit, order: fraction },
        isDigit ? Number(unit) : 0
      );
    }
  });

  return { lanes, frame };
};

// keep known lanes mounted so a lane fades from where it stands
export const mergeDirectLanes = (
  known: readonly DirectLane[],
  samples: readonly DirectSample[]
): readonly DirectLane[] => {
  const keys = new Set(known.map(({ key }) => key));
  const added = samples
    .flatMap(({ lanes }) => lanes)
    .filter(({ key }) => !keys.has(key) && Boolean(keys.add(key)));

  return added.length === 0
    ? known
    : [...known, ...added].sort((left, right) => left.order - right.order);
};
