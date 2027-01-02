import type { RangeType } from "@/components/morphing-chart/data/chart-data";

const MINUTES_PER_HOUR = 60;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const DAY_LABEL_STEP_MS = 5 * MINUTE_MS;

const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTH_NAMES_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function getProgress(index: number, pointCount: number) {
  return Math.max(0, Math.min(1, index / Math.max(1, pointCount - 1)));
}

function getDateAtProgress(start: number, duration: number, progress: number) {
  return new Date(start + duration * progress);
}

function getTodayStart() {
  const today = new Date();

  // use local calendar dates for relative labels
  return Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
}

function formatTime(date: Date) {
  return `${String(date.getUTCHours()).padStart(2, "0")}:${String(
    date.getUTCMinutes(),
  ).padStart(2, "0")}`;
}

function formatMonthDay(date: Date) {
  return `${MONTH_NAMES_SHORT[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

function formatMonthDayHour(date: Date) {
  return `${formatMonthDay(date)} ${String(date.getUTCHours()).padStart(
    2,
    "0",
  )}`;
}

function isSameUtcDay(left: Date, right: Date) {
  return (
    left.getUTCFullYear() === right.getUTCFullYear() &&
    left.getUTCMonth() === right.getUTCMonth() &&
    left.getUTCDate() === right.getUTCDate()
  );
}

export function getCursorLabel(
  range: RangeType,
  index: number,
  pointCount: number,
) {
  const progress = getProgress(index, pointCount);
  const todayStart = getTodayStart();

  if (index === pointCount - 1) return "LIVE";

  if (range === "1H") {
    const totalMinutes = 3 * MINUTES_PER_HOUR + 5 + Math.round(progress * 60);
    const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR) % 24;
    const minutes = totalMinutes % MINUTES_PER_HOUR;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0",
    )}`;
  }

  if (range === "1D") {
    const now = new Date();
    const minutesToday = now.getHours() * MINUTES_PER_HOUR + now.getMinutes();
    const end = todayStart + minutesToday * MINUTE_MS;
    const date = getDateAtProgress(end - DAY_MS, DAY_MS, progress);
    const rounded = new Date(
      Math.round(date.getTime() / DAY_LABEL_STEP_MS) * DAY_LABEL_STEP_MS,
    );

    // show the date until the label reaches today
    return rounded.getTime() < todayStart
      ? `${formatMonthDay(rounded)} ${formatTime(rounded)}`
      : formatTime(rounded);
  }

  if (range === "1W") {
    const start = todayStart - 7 * DAY_MS + 21 * 60 * 60 * 1000;
    const end = todayStart + 20 * 60 * 60 * 1000;
    const date = getDateAtProgress(start, end - start, progress);
    const today = new Date(todayStart);

    // include the date and hour until the current day begins
    return isSameUtcDay(date, today)
      ? String(date.getUTCHours()).padStart(2, "0")
      : formatMonthDayHour(date);
  }

  if (range === "1M") {
    const start = todayStart - 30 * DAY_MS + 14 * 60 * 60 * 1000;
    const end = todayStart + 20 * 60 * 60 * 1000;
    const date = getDateAtProgress(start, end - start, progress);

    // include the date and hour in month labels
    return formatMonthDayHour(date);
  }

  const start = todayStart - 365 * DAY_MS;
  const date = getDateAtProgress(start, 365 * DAY_MS, progress);

  // shorten labels in the current year and include the year for older dates
  return date.getUTCFullYear() < new Date().getUTCFullYear()
    ? `${MONTH_NAMES_LONG[date.getUTCMonth()]} ${date.getUTCFullYear()}`
    : formatMonthDay(date);
}

export function formatPercent(value: number) {
  return value === 0 ? "0%" : `${Math.abs(value).toFixed(2)}%`;
}
