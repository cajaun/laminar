type PlainObject = Readonly<Record<string, unknown>>;

const isPlainObject = (value: unknown): value is PlainObject =>
  typeof value === "object" &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

const areObjectsEqual = (
  left: PlainObject,
  right: PlainObject,
  depth: number
) => {
  const keys = Object.keys(left);

  return (
    keys.length === Object.keys(right).length &&
    keys.every(
      (key) => key in right && isEqualToDepth(left[key], right[key], depth)
    )
  );
};

// bound the depth so animated style handles never trigger a deep walk
export const isEqualToDepth = (
  left: unknown,
  right: unknown,
  depth: number
): boolean => {
  if (Object.is(left, right)) return true;
  if (depth <= 0) return false;

  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((value, index) =>
        isEqualToDepth(value, right[index], depth - 1)
      )
    );
  }

  return (
    isPlainObject(left) &&
    isPlainObject(right) &&
    areObjectsEqual(left, right, depth - 1)
  );
};

// compare lane props while letting a lane skip a direction it does not use
export const arePropsEqualExceptDirection = <
  T extends { readonly direction: unknown },
>(
  previous: T,
  next: T
) =>
  areObjectsEqual(
    { ...previous, direction: undefined },
    { ...next, direction: undefined },
    0
  );
