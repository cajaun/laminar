export const REEL_LENGTH = 10;

// repeat zero after nine so a wrapped position always has a neighbour
export const REEL_DIGITS: readonly number[] = Array.from(
  { length: REEL_LENGTH + 1 },
  (_, position) => position % REEL_LENGTH
);

// wrap an unbounded reel position into one turn of the digit wheel
export const wrapReelPosition = (position: number) => {
  "worklet";

  return ((position % REEL_LENGTH) + REEL_LENGTH) % REEL_LENGTH;
};

// find the signed distance to the next digit in the direction of travel
export const getReelDelta = (
  previousDigit: number,
  digit: number,
  direction: number
) => {
  const delta = digit - previousDigit;

  if (direction > 0 && delta < 0) return delta + REEL_LENGTH;
  if (direction < 0 && delta > 0) return delta - REEL_LENGTH;
  return delta;
};
