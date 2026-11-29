import { Mars, Venus, type LucideIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { QueryState } from '../../../components/ui/QueryState';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ViewAllButton, WidgetCard } from '../../../components/ui/WidgetCard';
import { formatNumber } from '../../../lib/format';
import { useGenderSplit } from '../hooks';
import type { DateRange } from '../types';

const MALE_COLOR = '#1d4ed8';
const FEMALE_COLOR = '#9333ea';

function GenderRow({
  icon: Icon,
  label,
  color,
  count,
  percent,
}: {
  icon: LucideIcon;
  label: string;
  color: string;
  count: number;
  percent: number;
}) {
  return (
    <li className="flex items-center gap-3">
      <span
        className="flex size-8 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: color }}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex-1">
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-xs text-muted">{formatNumber(count)} patients</p>
      </div>
      <p className="text-sm font-semibold text-ink">{percent}%</p>
    </li>
  );
}

/** "Patient Visits" in the design: male / female share as a gauge-style donut. */
export function GenderSplitCard({ range }: { range: DateRange }) {
  const query = useGenderSplit(range);

  return (
    <WidgetCard title="Patient Visits" action={<ViewAllButton />}>
      <QueryState
        query={query}
        loading={<Skeleton className="h-64" />}
        isEmpty={(split) => split.totalPatients === 0}
        emptyMessage="No patient visits in this period."
      >
        {(split) => (
          <>
            <div className="relative h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Male', value: split.male.count },
                      { name: 'Female', value: split.female.count },
                    ]}
                    dataKey="value"
                    innerRadius="72%"
                    outerRadius="95%"
                    startAngle={225}
                    endAngle={-45}
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    <Cell fill={MALE_COLOR} />
                    <Cell fill={FEMALE_COLOR} />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-xs text-muted">All Patients</p>
                <p className="text-xl font-bold text-ink">
                  {formatNumber(split.totalPatients)}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              <GenderRow
                icon={Mars}
                label="Male"
                color={MALE_COLOR}
                {...split.male}
              />
              <GenderRow
                icon={Venus}
                label="Female"
                color={FEMALE_COLOR}
                {...split.female}
              />
            </ul>
          </>
        )}
      </QueryState>
    </WidgetCard>
  );
}
