import { useCommitted } from "./use-committed";

type ValueTransition = {
  readonly value: string;
  readonly structure: string;
  readonly hasAnimated: boolean;
};

// settle the first value before later values enable motion
export const useValueTransition = (
  value: string,
  isLeadingChange: boolean,
  structure = ""
) => {
  let valueChanged = false;
  let shapeChanged = false;

  const { hasAnimated } = useCommitted<ValueTransition>((committed) => {
    valueChanged = committed !== undefined && committed.value !== value;
    shapeChanged = committed !== undefined && committed.structure !== structure;

    return {
      value,
      structure,
      hasAnimated:
        committed?.hasAnimated === true || valueChanged || isLeadingChange,
    };
  });

  return {
    hasAnimated,
    valueChanged,
    structureChanged: hasAnimated && shapeChanged,
  };
};
