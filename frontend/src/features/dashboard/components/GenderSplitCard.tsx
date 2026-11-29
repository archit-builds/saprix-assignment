import { Mars, Venus, type LucideIcon } from 'lucide-react';
import { QueryState } from '../../../components/ui/QueryState';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ViewAllButton, WidgetCard } from '../../../components/ui/WidgetCard';
import { formatNumber } from '../../../lib/format';
import { useGenderSplit } from '../hooks';
import type { DateRange } from '../types';
import { DottedGauge } from './DottedGauge';

const MALE_COLOR = '#1f6db2'; // Base-Primary
const FEMALE_COLOR = '#6b21a8';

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
        className="flex size-10 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: color }}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-xs text-muted">{formatNumber(count)} patients</p>
      </div>
      <p className="text-base font-bold text-ink">{percent}%</p>
    </li>
  );
}

/** "Patient Visits" in the design: male / female share as dotted gauge rings. */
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
            <DottedGauge
              rings={[
                {
                  label: 'Male',
                  percent: split.male.percent,
                  color: MALE_COLOR,
                },
                {
                  label: 'Female',
                  percent: split.female.percent,
                  color: FEMALE_COLOR,
                },
              ]}
            >
              <p className="text-sm text-muted">All Patients</p>
              <p
                className="text-2xl font-bold text-ink"
                title={`${formatNumber(split.totalPatients)} of ${formatNumber(split.registeredPatients)} registered patients seen in this period`}
              >
                {split.visitRatePercent}%
              </p>
            </DottedGauge>
            <ul className="mt-4 space-y-4">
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
