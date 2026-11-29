import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { QueryState } from '../../../components/ui/QueryState';
import { Skeleton } from '../../../components/ui/Skeleton';
import { WidgetCard } from '../../../components/ui/WidgetCard';
import { formatCurrency, formatNumber } from '../../../lib/format';
import { useTopDepartments } from '../hooks';
import type { DateRange, TopDepartments } from '../types';

const TOP_LIMIT = 6;
const COLORS = [
  '#1d4ed8',
  '#14b8a6',
  '#9333ea',
  '#f97316',
  '#eab308',
  '#64748b',
];
const OTHERS_COLOR = '#cbd5e1';

interface Slice {
  name: string;
  appointments: number;
  color: string;
}

/** Top departments plus an "Others" slice, so the donut adds up to the total. */
function toSlices(data: TopDepartments): Slice[] {
  const slices = data.departments.map((department, i) => ({
    name: department.name,
    appointments: department.appointments,
    color: COLORS[i % COLORS.length],
  }));
  const rest =
    data.totalAppointments -
    slices.reduce((sum, slice) => sum + slice.appointments, 0);
  if (rest > 0)
    slices.push({ name: 'Others', appointments: rest, color: OTHERS_COLOR });
  return slices.filter((slice) => slice.appointments > 0);
}

export function TopDepartmentsCard({
  range,
  className,
}: {
  range: DateRange;
  className?: string;
}) {
  const query = useTopDepartments(range, TOP_LIMIT);

  return (
    <WidgetCard title="Top Departments" className={className}>
      <QueryState
        query={query}
        loading={<Skeleton className="h-64" />}
        isEmpty={(data) => data.totalAppointments === 0}
        emptyMessage="No appointments in this period."
      >
        {(data) => {
          const slices = toSlices(data);
          return (
            <>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="relative size-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={slices}
                        dataKey="appointments"
                        nameKey="name"
                        innerRadius="64%"
                        outerRadius="98%"
                        paddingAngle={4}
                        cornerRadius={6}
                        stroke="none"
                        isAnimationActive={false}
                      >
                        {slices.map((slice) => (
                          <Cell key={slice.name} fill={slice.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [
                          formatNumber(Number(value)),
                          'Appointments',
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-[11px] text-muted">Appointments</p>
                    <p className="text-xl font-bold text-ink">
                      {formatNumber(data.totalAppointments)}
                    </p>
                  </div>
                </div>

                <ul className="w-full space-y-2">
                  {data.departments.map((department, i) => (
                    <li
                      key={department.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="flex-1 truncate text-ink">
                        {department.name}
                      </span>
                      <span className="text-xs text-muted">
                        {formatNumber(department.appointments)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-line/60 p-3">
                  <dt className="text-xs text-muted">Revenue Generated</dt>
                  <dd className="text-base font-semibold text-ink">
                    {formatCurrency(data.totalRevenue)}
                  </dd>
                </div>
                <div className="rounded-lg border border-line/60 p-3">
                  <dt className="text-xs text-muted">Appointments in period</dt>
                  <dd className="text-base font-semibold text-ink">
                    {formatNumber(data.totalAppointments)}
                  </dd>
                </div>
              </dl>
            </>
          );
        }}
      </QueryState>
    </WidgetCard>
  );
}
