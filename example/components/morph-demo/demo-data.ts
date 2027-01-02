export const fontSizes = [32, 40, 48] as const;

export const fontWeights = [
  {
    label: "Regular",
    fontWeight: "400",
  },
  {
    label: "Semibold",
    fontWeight: "600",
  },
  {
    label: "Bold",
    fontWeight: "700",
  },
] as const;

export const editorWords = ["Craft", "Creative"] as const;
export const standaloneWords = [
  "Laminar",
  "Linear",
  "Lamina",
  "Laminae",
] as const;
export const buttonWords = [
  "Run Simulation",
  "Running Simulation",
  "Simulation Done!",
] as const;
export const singleIconValues = ["Continue", "Confirm"] as const;
export const multiIconValues = [
  "Run Simulation",
  "Running Simulation",
  "Simulation Done!",
] as const;
export const transactionStates = [
  "Analyzing Transaction",
  "Transaction Safe",
  "Transaction Warning",
] as const;
export const confirmContinueWords = ["Continue", "Confirm"] as const;
export const numberValues = ["$1,234", "$12,345", "$1,089", "$980"] as const;

export const reelStepValues = [
  "$0",
  "$2",
  "$28",
  "$288",
  "$2,888",
  "$28,888",
  "$288,888",
  "$2,888,888",
  "$28,888,888",
  "$288,888,888",
  "$2,888,888,888",
  "$28,888,888,888",
  "$288,888,888,888",
] as const;

export const numberTickerValues = [
  "$10.06",
  "$20.12",
  "$40.24",
  "$100.60",
  "$201.21",
  "$402.43",
  "$1,006.09",
  "$4,024.39",
  "$8,048.78",
  "$12,038.41",
  "$15,769.95",
  "$19,278.41",
  "$22,670.18",
  "$26,061.94",
  "$29,453.70",
  "$32,845.47",
  "$36,237.23",
  "$39,628.99",
  "$43,020.75",
  "$49,804.28",
  "$53,196.04",
  "$56,587.81",
  "$59,979.57",
  "$63,371.33",
  "$66,763.09",
  "$73,546.62",
  "$76,938.38",
  "$80,330.15",
  "$87,113.67",
  "$90,505.43",
  "$93,897.20",
  "$97,288.96",
] as const;

export const ESTIMATE_YEARS = 10;
export const ANNUAL_RATE = 0.06;
export const PROJECTION_YEARS = 30;

// widen each step as the deposit grows so small amounts stay easy to pick
const sliderDeposits = [
  1, 5, 10, 20, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1_000, 2_000, 4_000,
  6_000, 8_000,
  ...Array.from({ length: 46 }, (_, step) => 10_000 + step * 2_000),
];
export const INITIAL_DEPOSIT_INDEX = sliderDeposits.indexOf(1_000);

// drop the cents once an amount reaches the given limit
const formatDollars = (amount: number, wholeFrom: number) => {
  const fractionDigits = amount >= wholeFrom ? 0 : 2;
  const unit = 10 ** fractionDigits;

  // round down so an estimate never shows a cent that has not been earned
  return `$${(Math.floor(amount * unit) / unit).toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
};

// derive each estimate from its deposit so both amounts always agree
export const numberTickerSliderValues = sliderDeposits.map((deposit) => ({
  deposit: formatDollars(deposit, 1_000),
  estimate: formatDollars(
    deposit * (1 + ANNUAL_RATE) ** ESTIMATE_YEARS,
    100_000,
  ),
}));

export const textIdentityWords = ["Laminar", "Linear", "Lamina"] as const;
export const slotMechanismValues = [
  "$1,234",
  "$1,089",
  "$1,980",
  "$1,305",
] as const;
export const animationLayerValues = ["$1,234", "$1,089", "$1,980", "$1,305"] as const;
// grow by one digit at a time so each step adds one lane
export const reelStepMechanismValues = [
  "$0",
  "$2",
  "$28",
  "$288",
  "$2,888",
  "$28,888",
  "$288,888",
] as const;
// add and remove places on the left while the cents stay put
export const tickerMechanismValues = [
  "$9.50",
  "$12.84",
  "$128.40",
  "$131.75",
  "$1,284.06",
] as const;
export const autoSizeValues = [
  "Run Simulation",
  "Running Simulation",
  "Simulation Done!",
] as const;

export const examplePages = [
  { id: "textIdentity", label: "Text" },
  { id: "animationLayer", label: "Number" },
  { id: "autoSize", label: "Auto Size" },
  { id: "slotsMechanism", label: "Slots" },
  { id: "reelStepMechanism", label: "Reel Step" },
  { id: "tickerMechanism", label: "Ticker" },
  { id: "singleIcon", label: "Single Icon" },
  { id: "multiIcon", label: "Multiple Icons" },
  { id: "editor", label: "Editor" },
  { id: "words", label: "Words" },
  { id: "button", label: "Button" },
  { id: "transaction", label: "Transaction" },
  { id: "confirmation", label: "Confirmation" },
  { id: "numbers", label: "Numbers" },
  { id: "slots", label: "Slots" },
  { id: "reelStep", label: "Reel Step" },
  { id: "numberTicker", label: "Number Ticker" },
  { id: "numberTickerSlider", label: "Number Ticker Slider" },
  { id: "numberInput", label: "Number Input" },
] as const;

export const componentPages = [
  { id: "ethereum", label: "Ethereum" },
] as const;

export const demoTabGroups = [
  {
    id: "examples",
    label: "Examples",
    pageIds: [
      "numbers",
      "slots",
      "reelStep",
      "editor",
      "words",
      "button",
      "transaction",
      "confirmation",
      "numberTicker",
    ],
    componentIds: [],
  },
  {
    id: "howItWorks",
    label: "How it works",
    pageIds: [
      "textIdentity",
      "animationLayer",
      "autoSize",
      "slotsMechanism",
      "reelStepMechanism",
      "tickerMechanism",
      "singleIcon",
      "multiIcon",
    ],
    componentIds: [],
  },
  {
    id: "components",
    label: "Components",
    pageIds: ["numberTickerSlider", "numberInput"],
    componentIds: ["ethereum"],
  },
] as const;

export type DemoTabGroup = (typeof demoTabGroups)[number];

export const stepForward = (index: number, length: number) =>
  (index + 1) % length;

export const stepBackward = (index: number, length: number) =>
  (index - 1 + length) % length;

export type ExamplePage = (typeof examplePages)[number];
export type ExamplePageId = (typeof examplePages)[number]["id"];
export type ComponentPage = (typeof componentPages)[number];
export type ComponentPageId = (typeof componentPages)[number]["id"];
