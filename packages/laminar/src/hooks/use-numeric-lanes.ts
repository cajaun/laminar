import type { NumericFlowDirection } from "../types";
import {
  findNumericLeadLength,
  splitDisplayUnits,
} from "../model/display-units";
import { reconcileNumericLanes } from "../model/numeric-lanes";
import { useCommitted } from "./use-committed";

type NumericLaneLedger = {
  readonly value: string;
  readonly units: readonly string[];
  readonly laneKeys: readonly number[];
  readonly nextSeed: number;
  readonly direction: NumericFlowDirection;
  readonly leadLength: number;
};

const createLedger = (value: string): NumericLaneLedger => {
  const units = splitDisplayUnits(value);

  return {
    value,
    units,
    laneKeys: units.map((_, index) => index),
    nextSeed: units.length,
    direction: 0,
    leadLength: findNumericLeadLength(units),
  };
};

// retain numeric lane identities as the value changes
export const useNumericLanes = (value: string): NumericLaneLedger =>
  useCommitted<NumericLaneLedger>((committed) => {
    if (committed === undefined) return createLedger(value);
    if (committed.value === value) return committed;

    const units = splitDisplayUnits(value);

    return {
      value,
      units,
      leadLength: findNumericLeadLength(units),
      ...reconcileNumericLanes(
        committed.value,
        value,
        committed.laneKeys,
        committed.nextSeed,
        committed.units,
        units
      ),
    };
  });
