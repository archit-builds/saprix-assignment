import { useState } from 'react';
import { useAuth } from '../auth/auth-context';
import { ComingSoonCard } from './components/ComingSoonCard';
import { DateRangePicker } from './components/DateRangePicker';
import { DoctorsCard } from './components/DoctorsCard';
import { GenderSplitCard } from './components/GenderSplitCard';
import { KpiCards } from './components/KpiCards';
import { LatestAppointmentsTable } from './components/LatestAppointmentsTable';
import { PatientStatisticsChart } from './components/PatientStatisticsChart';
import { TopDepartmentsCard } from './components/TopDepartmentsCard';
import { DEFAULT_RANGE } from './date-range';
import type { DateRange } from './types';

/**
 * Layout follows "Dashboard v1" in the design. Every widget takes the selected
 * range, so changing it refetches all of them.
 */
export function DashboardPage() {
  const { session } = useAuth();
  const [range, setRange] = useState<DateRange>(DEFAULT_RANGE);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Welcome, Admin</h1>
          <p className="text-sm text-muted">{session?.user.hospital.name}</p>
        </div>
        <DateRangePicker value={range} onChange={setRange} />
      </div>

      <KpiCards range={range} />

      <div className="grid gap-6 xl:grid-cols-5">
        <ComingSoonCard title="Appointment Request" className="xl:col-span-2" />
        <PatientStatisticsChart range={range} className="xl:col-span-3" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <ComingSoonCard title="Patient Reports" />
        <GenderSplitCard range={range} />
        <DoctorsCard range={range} />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <TopDepartmentsCard range={range} className="xl:col-span-2" />
        <ComingSoonCard title="Patient Record" className="xl:col-span-3" />
      </div>

      <LatestAppointmentsTable
        key={`${range.from}_${range.to}`}
        range={range}
      />
    </div>
  );
}
