// keep the demo balance and price fixed so the same keys show the same numbers
export const ETH_PRICE = 2_242.2;
export const ETH_BALANCE_LABEL = "114.585 ETH";
export const MAX_AMOUNT = "256919.53";
// keep the exact balance behind the rounded dollar amount
const MAX_ETH = "114.58368127";

const MAX_INTEGER_DIGITS = 13;
const MAX_FRACTION_DIGITS = 2;
const ETH_FRACTION_DIGITS = 8;

export const canAppendDigit = (amount: string) => {
  const [integer, fraction] = amount.split(".");

  return fraction === undefined
    ? integer.length < MAX_INTEGER_DIGITS
    : fraction.length < MAX_FRACTION_DIGITS;
};

export const formatAmount = (amount: string) => {
  const [integer, fraction] = amount.split(".");
  const grouped = Number(integer || 0).toLocaleString("en-US");

  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
};

// cut the extra digits so the converted amount never exceeds the balance
export const formatEth = (amount: string) => {
  if (amount === MAX_AMOUNT) return MAX_ETH;

  const scale = 10 ** ETH_FRACTION_DIGITS;
  const eth = Math.floor((Number(amount) / ETH_PRICE) * scale) / scale;

  return eth.toFixed(ETH_FRACTION_DIGITS).replace(/\.?0+$/, "");
};

export const isOverBalance = (amount: string) =>
  Number(amount) > Number(MAX_AMOUNT);

// change the message after repeated attempts above the balance
export const getBalanceWarning = (attempts: number) => {
  if (attempts > 6) return "Still not enough ETH 😳";
  if (attempts > 3) return "Still not enough ETH";
  return "Not enough ETH";
};
