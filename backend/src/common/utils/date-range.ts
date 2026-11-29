import { BadRequestException } from '@nestjs/common';

/** All dates in the API are calendar days in UTC, formatted as YYYY-MM-DD. */
export const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const DEFAULT_RANGE_DAYS = 30;
export const MAX_RANGE_DAYS = 366;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface DateRange {
  /** First day, inclusive (YYYY-MM-DD). */
  from: string;
  /** Last day, inclusive (YYYY-MM-DD). */
  to: string;
  /** Start of `from` (UTC midnight), inclusive. */
  start: Date;
  /** Start of the day after `to` (UTC midnight), exclusive. */
  end: Date;
  /** Number of days in the range. */
  days: number;
}

export function isValidDateOnly(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  // Rejects impossible dates such as 2025-02-30 that JS would roll over.
  return !Number.isNaN(date.getTime()) && formatDateOnly(date) === value;
}

export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

function buildRange(start: Date, days: number): DateRange {
  const end = addDays(start, days);
  return {
    from: formatDateOnly(start),
    to: formatDateOnly(addDays(end, -1)),
    start,
    end,
    days,
  };
}

/**
 * Resolves optional `from`/`to` query values into an inclusive day range.
 * Defaults: `to` = today (UTC), `from` = 29 days before `to` (30 days total).
 * Format is validated by the DTO; this enforces the cross-field rules.
 */
export function resolveDateRange(
  query: { from?: string; to?: string },
  now: Date = new Date(),
): DateRange {
  const last = query.to ? parseDateOnly(query.to) : startOfUtcDay(now);
  const first = query.from
    ? parseDateOnly(query.from)
    : addDays(last, -(DEFAULT_RANGE_DAYS - 1));

  if (first > last) {
    throw new BadRequestException('"from" must be on or before "to"');
  }

  const days = Math.round((last.getTime() - first.getTime()) / MS_PER_DAY) + 1;
  if (days > MAX_RANGE_DAYS) {
    throw new BadRequestException(
      `Date range cannot be longer than ${MAX_RANGE_DAYS} days`,
    );
  }

  return buildRange(first, days);
}

/** The period of the same length immediately before `range`. */
export function previousPeriod(range: DateRange): DateRange {
  return buildRange(addDays(range.start, -range.days), range.days);
}

/** Every day in the range as YYYY-MM-DD, in order. */
export function eachDay(range: DateRange): string[] {
  return Array.from({ length: range.days }, (_, i) =>
    formatDateOnly(addDays(range.start, i)),
  );
}
