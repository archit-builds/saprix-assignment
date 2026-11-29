/** Display formatting. Dates are shown in UTC, the same calendar the API uses. */

const numberFormat = new Intl.NumberFormat('en-US');
const currencyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const compactCurrencyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const dayMonth = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const dayMonthYear = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const time = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
});

const asDate = (value: string) =>
  new Date(value.length === 10 ? `${value}T00:00:00Z` : value);

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatCurrency = (value: number) => currencyFormat.format(value);
export const formatCompactCurrency = (value: number) =>
  compactCurrencyFormat.format(value);

/** "25 May" */
export const formatDayMonth = (day: string) => dayMonth.format(asDate(day));

/** "25 May 2025" */
export const formatDate = (day: string) => dayMonthYear.format(asDate(day));

/** "17 Jun 2025, 09:00 AM to 10:00 AM" */
export const formatTimeSlot = (start: string, end: string) =>
  `${formatDate(start)}, ${time.format(asDate(start))} to ${time.format(asDate(end))}`;

/** "+20%", "-15.5%", or "—" when the change is undefined. */
export function formatChange(change: number | null): string {
  if (change === null) return '—';
  return `${change > 0 ? '+' : ''}${change}%`;
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
