import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { QueryState } from '../../../components/ui/QueryState';
import { Skeleton } from '../../../components/ui/Skeleton';
import { WidgetCard } from '../../../components/ui/WidgetCard';
import { formatDate, formatDayMonth, formatNumber } from '../../../lib/format';
import { usePatientStats } from '../hooks';
import type { DateRange } from '../types';

/** "Base-Primary" from the design. */
const NEW_COLOR = '#1f6db2';
const OLD_COLOR = '#bfdbfe';

function Legend() {
  return (
    <div className="flex items-center gap-4 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: NEW_COLOR }}
        />
        New Patients
      </span>
      <span className="flex items-center gap-1.5">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: OLD_COLOR }}
        />
        Old Patients
      </span>
    </div>
  );
}

export function PatientStatisticsChart({
  range,
  className,
}: {
  range: DateRange;
  className?: string;
}) {
  const query = usePatientStats(range);

  return (
    <WidgetCard title="Patients Statistics" className={className}>
      <QueryState
        query={query}
        loading={<Skeleton className="h-72" />}
        isEmpty={(stats) => stats.totalPatients === 0}
        emptyMessage="No patient visits in this period."
      >
        {(stats) => (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-ink">
                Total No of Patients :{' '}
                <span className="font-semibold">
                  {formatNumber(stats.totalPatients)}
                </span>
                <span className="ml-2 text-xs text-muted">
                  ({formatNumber(stats.newPatients)} new,{' '}
                  {formatNumber(stats.oldPatients)} returning)
                </span>
              </p>
              <Legend />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.days}
                  margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
                >
                  <CartesianGrid vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDayMonth}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    itemStyle={{ color: '#0f172a' }}
                    labelFormatter={(label) => formatDate(String(label))}
                  />
                  <Bar
                    dataKey="newPatients"
                    name="New patients"
                    stackId="patients"
                    fill={NEW_COLOR}
                  />
                  <Bar
                    dataKey="oldPatients"
                    name="Old patients"
                    stackId="patients"
                    fill={OLD_COLOR}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </QueryState>
    </WidgetCard>
  );
}
