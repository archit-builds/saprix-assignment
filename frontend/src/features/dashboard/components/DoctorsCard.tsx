import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { QueryState } from '../../../components/ui/QueryState';
import { SkeletonRows } from '../../../components/ui/Skeleton';
import { ViewAllButton, WidgetCard } from '../../../components/ui/WidgetCard';
import { useDoctors } from '../hooks';
import type { DateRange } from '../types';

const DOCTORS_SHOWN = 5;

export function DoctorsCard({ range }: { range: DateRange }) {
  const query = useDoctors(range, DOCTORS_SHOWN);

  return (
    <WidgetCard title="Doctors" action={<ViewAllButton />}>
      <QueryState
        query={query}
        loading={<SkeletonRows rows={DOCTORS_SHOWN} />}
        isEmpty={(page) => page.data.length === 0}
        emptyMessage="No doctors found."
      >
        {(page) => (
          <ul className="divide-y divide-line/40">
            {page.data.map((doctor) => (
              <li key={doctor.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={doctor.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {doctor.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {doctor.department.name} · {doctor.appointmentsInRange}{' '}
                    appts
                  </p>
                </div>
                {doctor.availability === 'AVAILABLE' ? (
                  <Badge tone="success">Available</Badge>
                ) : (
                  <Badge tone="danger">Unavailable</Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </WidgetCard>
  );
}
