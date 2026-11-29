/**
 * Percentage change from `previous` to `current`, rounded to 1 decimal place.
 *
 * When the previous value is 0 the change is mathematically undefined:
 * - 0 -> 0 returns 0 (nothing changed)
 * - 0 -> N returns null (no meaningful percentage; the UI shows "—" / "new")
 */
export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return roundTo(((current - previous) / previous) * 100, 1);
}

/** Share of `part` in `total` as a percentage (0 when total is 0), rounded to 1 decimal. */
export function percentShare(part: number, total: number): number {
  if (total === 0) return 0;
  return roundTo((part / total) * 100, 1);
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
