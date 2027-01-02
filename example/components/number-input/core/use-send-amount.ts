import { useCallback, useReducer } from "react";
import { canAppendDigit, isOverBalance, MAX_AMOUNT } from "./send-amount";

type SendAmountState = {
  readonly amount: string;
  readonly isMax: boolean;
  // count the edits that end above the balance
  readonly attempts: number;
  // replace the whole amount instead of rolling single digits
  readonly epoch: number;
};

type SendAmountAction =
  | { readonly type: "digit"; readonly digit: number }
  | { readonly type: "decimal" | "backspace" | "clear" | "max" };

const initialState: SendAmountState = {
  amount: "0",
  isMax: false,
  attempts: 0,
  epoch: 0,
};

const edit = (state: SendAmountState, amount: string): SendAmountState => ({
  ...state,
  amount,
  isMax: false,
  attempts: isOverBalance(amount) ? state.attempts + 1 : state.attempts,
});

const reducer = (
  state: SendAmountState,
  action: SendAmountAction,
): SendAmountState => {
  const { amount } = state;

  switch (action.type) {
    case "digit":
      if (amount === "0") {
        return action.digit === 0 ? state : edit(state, String(action.digit));
      }
      return canAppendDigit(amount)
        ? edit(state, `${amount}${action.digit}`)
        : state;
    case "decimal":
      return amount.includes(".") ? state : edit(state, `${amount}.`);
    case "backspace":
      if (amount === "0") return state;
      return edit(state, amount.length === 1 ? "0" : amount.slice(0, -1));
    case "clear":
      return amount === "0"
        ? state
        : { ...edit(state, "0"), epoch: state.epoch + 1 };
    case "max":
      return state.isMax
        ? state
        : { ...state, amount: MAX_AMOUNT, isMax: true, epoch: state.epoch + 1 };
  }
};

export function useSendAmount() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const appendDigit = useCallback(
    (digit: number) => dispatch({ type: "digit", digit }),
    [],
  );
  const addDecimal = useCallback(() => dispatch({ type: "decimal" }), []);
  const backspace = useCallback(() => dispatch({ type: "backspace" }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const applyMax = useCallback(() => dispatch({ type: "max" }), []);

  return { ...state, appendDigit, addDecimal, backspace, clear, applyMax };
}
