import { formatNumber } from '../../../lib/format';
import { todayUtc } from '../date-range';
import { useSummary } from '../hooks';

/**
 * "Today you have N visits." N = appointments scheduled today (UTC) at the
 * admin's hospital. Independent of the selected date range.
 */
export function TodayVisits() {
  const today = todayUtc();
  const query = useSummary({ from: today, to: today });

  if (query.isPending) {
    return (
      <span className="inline-block h-4 w-40 animate-pulse rounded bg-line/50" />
    );
  }
  if (query.isError) return null;

  const visits = query.data.appointments.value;
  return (
    <>
      Today you have {formatNumber(visits)} {visits === 1 ? 'visit' : 'visits'}.
    </>
  );
}
