import {
  CalendarCheck,
  Stethoscope,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { Badge } from '../../../components/ui/Badge';
import { QueryState } from '../../../components/ui/QueryState';
import { Skeleton } from '../../../components/ui/Skeleton';
import {
  formatChange,
  formatCurrency,
  formatDate,
  formatNumber,
} from '../../../lib/format';
import { useSummary } from '../hooks';
import type { DateRange, Metric, Summary } from '../types';

interface KpiConfig {
  key: 'patients' | 'appointments' | 'doctors' | 'transactions';
  label: string;
  icon: LucideIcon;
  color: string;
  format: (value: number) => string;
}

const KPIS: KpiConfig[] = [
  {
    key: 'patients',
    label: 'All Patients',
    icon: Users,
    color: '#2563eb',
    format: formatNumber,
  },
  {
    key: 'appointments',
    label: 'Appointments',
    icon: CalendarCheck,
    color: '#f97316',
    format: formatNumber,
  },
  {
    key: 'doctors',
    label: 'Total Doctors',
    icon: Stethoscope,
    color: '#9333ea',
    format: formatNumber,
  },
  {
    key: 'transactions',
    label: 'Transactions',
    icon: Wallet,
    color: '#db2777',
    format: formatCurrency,
  },
];

function changeTone(change: number | null) {
  if (change === null || change === 0) return 'neutral';
  return change > 0 ? 'success' : 'danger';
}

function KpiCard({
  config,
  metric,
  previousRange,
}: {
  config: KpiConfig;
  metric: Metric;
  previousRange: Summary['previousRange'];
}) {
  const { key, label, icon: Icon, color, format } = config;
  const comparison = `vs ${formatDate(previousRange.from)} - ${formatDate(previousRange.to)} (${format(metric.previous)})`;

  return (
    <article className="rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line/50">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="flex size-10 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: color }}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs text-muted">{label}</p>
            <p className="text-xl font-bold text-ink">{format(metric.value)}</p>
          </div>
        </div>
        <span title={comparison}>
          <Badge tone={changeTone(metric.changePercent)}>
            {formatChange(metric.changePercent)}
          </Badge>
          <span className="sr-only">{comparison}</span>
        </span>
      </div>

      <div className="mt-3 h-12" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={metric.trend}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
          >
            <defs>
              <linearGradient id={`spark-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#spark-${key})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export function KpiCards({ range }: { range: DateRange }) {
  const query = useSummary(range);

  // The error message is shown in one card spanning the KPI row.
  return (
    <div
      className={
        query.isError
          ? 'rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line/50'
          : undefined
      }
    >
      <QueryState
        query={query}
        loading={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KPIS.map((kpi) => (
              <Skeleton key={kpi.key} className="h-32 rounded-xl bg-surface" />
            ))}
          </div>
        }
      >
        {(summary) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KPIS.map((kpi) => (
              <KpiCard
                key={kpi.key}
                config={kpi}
                metric={summary[kpi.key]}
                previousRange={summary.previousRange}
              />
            ))}
          </div>
        )}
      </QueryState>
    </div>
  );
}
