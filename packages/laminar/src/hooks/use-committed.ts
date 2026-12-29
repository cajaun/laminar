import { useLayoutEffect, useRef } from "react";

// derive state from the last committed state without writing refs in render
// strict mode and interrupted renders repeat the resolver with the same input
export const useCommitted = <T>(
  resolve: (committed: T | undefined) => T
): T => {
  const committedRef = useRef<T | undefined>(undefined);
  const next = resolve(committedRef.current);

  useLayoutEffect(() => {
    committedRef.current = next;
  }, [next]);

  return next;
};
