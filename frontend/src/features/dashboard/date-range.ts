import type { DateRange } from './types';

/**
 * All dashboard dates are calendar days in UTC (YYYY-MM-DD), matching the API.
 */
const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const MAX_RANGE_DAYS = 366;

export const todayUtc = (): string => new Date().toISOString().slice(0, 10);

export function shiftDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  return new Date(date.getTime() + days * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

export function lastNDays(days: number): DateRange {
  const to = todayUtc();
  return { from: shiftDays(to, -(days - 1)), to };
}

export const DEFAULT_RANGE = (): DateRange => lastNDays(30);

export const PRESETS: { label: string; range: () => DateRange }[] = [
  { label: 'Last 7 days', range: () => lastNDays(7) },
  { label: 'Last 30 days', range: () => lastNDays(30) },
  { label: 'Last 60 days', range: () => lastNDays(60) },
  { label: 'Last 90 days', range: () => lastNDays(90) },
];

export function daysInRange({ from, to }: DateRange): number {
  return (
    Math.round(
      (new Date(`${to}T00:00:00Z`).getTime() -
        new Date(`${from}T00:00:00Z`).getTime()) /
        MS_PER_DAY,
    ) + 1
  );
}

/** Returns an error message, or null when the range is valid. */
export function validateRange(range: Partial<DateRange>): string | null {
  if (!range.from || !range.to) return 'Choose both a start and an end date.';
  if (range.from > range.to) return 'Start date must be on or before end date.';
  if (daysInRange(range as DateRange) > MAX_RANGE_DAYS)
    return `Range cannot be longer than ${MAX_RANGE_DAYS} days.`;
  return null;
}
