import {
  getInputLaneSnapshot,
  reconcileInputLanes,
  type InputGlyph,
} from "../model/input-lanes";
import { useCommitted } from "./use-committed";

type InputLaneLedger = {
  readonly value: string;
  readonly locale?: string;
  readonly units: readonly string[];
  readonly glyphs: readonly InputGlyph[];
  readonly laneKeys: readonly number[];
  readonly nextSeed: number;
};

type InputLaneState = {
  readonly ledger?: InputLaneLedger;
};

const DISABLED_STATE: InputLaneState = {};

// retain input lane identities around the caret and skip other slot modes
export const useInputLanes = (
  value: string,
  units: readonly string[],
  locale?: string,
  caretIndex?: number,
  enabled = true
): InputLaneLedger | undefined =>
  useCommitted<InputLaneState>((committed) => {
    if (!enabled) return DISABLED_STATE;

    const previous = committed?.ledger;
    const canReconcile = previous !== undefined && previous.locale === locale;
    if (canReconcile && previous.value === value) return committed!;

    const { glyphs, laneKeys } = getInputLaneSnapshot(units, locale);
    const lanes = canReconcile
      ? reconcileInputLanes(
          previous.units,
          units,
          previous.glyphs,
          glyphs,
          previous.laneKeys,
          previous.nextSeed,
          caretIndex
        )
      : { laneKeys, nextSeed: laneKeys.length };

    return {
      ledger: {
        value,
        locale,
        units,
        glyphs,
        laneKeys: lanes.laneKeys,
        nextSeed: lanes.nextSeed,
      },
    };
  }).ledger;
