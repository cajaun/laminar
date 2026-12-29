import type { ReactNode } from "react";
import { useCommitted } from "./use-committed";

type RunContent = {
  readonly value: string;
  readonly leading?: ReactNode;
  readonly leadingKey?: string | number;
  readonly leadingGap: number;
};

// hold the last displayed content until the next content has a width
export const useVisibleContent = (
  { value, leading, leadingKey, leadingGap }: RunContent,
  ready: boolean
): RunContent =>
  useCommitted<RunContent>((committed) =>
    ready || committed === undefined
      ? { value, leading, leadingKey, leadingGap }
      : committed
  );
