import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge, type BadgeTone } from '../../../components/ui/Badge';
import { QueryState } from '../../../components/ui/QueryState';
import { SkeletonRows } from '../../../components/ui/Skeleton';
import { WidgetCard } from '../../../components/ui/WidgetCard';
import { formatNumber, formatTimeSlot } from '../../../lib/format';
import { useAppointments } from '../hooks';
import type { Appointment, AppointmentStatus, DateRange } from '../types';

const PAGE_SIZE = 5;

const STATUS: Record<AppointmentStatus, { label: string; tone: BadgeTone }> = {
  SCHEDULED: { label: 'Scheduled', tone: 'info' },
  IN_PROGRESS: { label: 'In progress', tone: 'warning' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

const SESSION_TYPE: Record<Appointment['type'], string> = {
  VISIT: 'Visit',
  CONSULTATION: 'Consultation',
};

const COLUMNS = [
  'Patient ID',
  'Patient Name',
  'Session Type',
  'Doctor Name',
  'Status',
  'Date & Time',
];

/** Remount (via `key`) when the date range changes to reset to page 1. */
export function LatestAppointmentsTable({ range }: { range: DateRange }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<AppointmentStatus | ''>('');
  const query = useAppointments({
    ...range,
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
  });

  const statusFilter = (
    <label className="flex items-center gap-2 text-xs text-muted">
      Status
      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value as AppointmentStatus | '');
          setPage(1);
        }}
        className="rounded-md border border-line/70 bg-surface px-2 py-1 text-xs text-ink"
      >
        <option value="">All</option>
        {Object.entries(STATUS).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <WidgetCard title="Latest Appointments" action={statusFilter}>
      <QueryState
        query={query}
        loading={<SkeletonRows rows={PAGE_SIZE} />}
        isEmpty={(result) => result.meta.total === 0}
        emptyMessage={
          status
            ? `No ${STATUS[status].label.toLowerCase()} appointments in this period.`
            : 'No appointments in this period.'
        }
      >
        {({ data, meta }) => {
          const first = (meta.page - 1) * meta.limit + 1;
          const last = Math.min(meta.page * meta.limit, meta.total);
          return (
            <>
              <div
                className={`overflow-x-auto transition-opacity ${query.isPlaceholderData ? 'opacity-60' : ''}`}
              >
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="bg-table-head text-xs text-grey-900">
                      {COLUMNS.map((column) => (
                        <th
                          key={column}
                          scope="col"
                          className="px-3 py-2.5 font-medium first:rounded-l-md last:rounded-r-md"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/40">
                    {data.map((appointment) => (
                      <tr key={appointment.id}>
                        <td className="px-3 py-2.5 text-muted">
                          {appointment.patient.code}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-2 font-medium text-ink">
                            <Avatar name={appointment.patient.name} size="sm" />
                            {appointment.patient.name}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-muted">
                          {SESSION_TYPE[appointment.type]}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-2 text-ink">
                            <Avatar name={appointment.doctor.name} size="sm" />
                            {appointment.doctor.name}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge tone={STATUS[appointment.status].tone}>
                            {STATUS[appointment.status].label}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-muted">
                          {formatTimeSlot(
                            appointment.scheduledAt,
                            appointment.endsAt,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <nav
                aria-label="Appointments pagination"
                className="mt-3 flex items-center justify-between gap-2 text-xs text-muted"
              >
                <p>
                  Showing {formatNumber(first)}–{formatNumber(last)} of{' '}
                  {formatNumber(meta.total)}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={meta.page <= 1}
                    aria-label="Previous page"
                    className="rounded-md border border-line/70 p-1 text-ink hover:bg-canvas disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>
                  <span>
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={meta.page >= meta.totalPages}
                    aria-label="Next page"
                    className="rounded-md border border-line/70 p-1 text-ink hover:bg-canvas disabled:opacity-40"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </div>
              </nav>
            </>
          );
        }}
      </QueryState>
    </WidgetCard>
  );
}
