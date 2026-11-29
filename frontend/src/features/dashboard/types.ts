/** Response shapes of the dashboard API (mirrors the backend DTOs). */

export interface DateRange {
  /** YYYY-MM-DD, inclusive */
  from: string;
  /** YYYY-MM-DD, inclusive */
  to: string;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface Metric {
  value: number;
  previous: number;
  /** null when the previous period was 0 and the current one is not. */
  changePercent: number | null;
  trend: TrendPoint[];
}

export interface Summary {
  range: DateRange;
  previousRange: DateRange;
  patients: Metric;
  appointments: Metric;
  doctors: Metric;
  transactions: Metric;
}

export interface PatientStats {
  range: DateRange;
  totalPatients: number;
  newPatients: number;
  oldPatients: number;
  days: { date: string; newPatients: number; oldPatients: number }[];
}

export interface GenderSplit {
  range: DateRange;
  totalPatients: number;
  /** Patients registered at the hospital by the end of the range. */
  registeredPatients: number;
  /** totalPatients / registeredPatients, as a % (1 decimal). */
  visitRatePercent: number;
  male: { count: number; percent: number };
  female: { count: number; percent: number };
}

export interface TopDepartments {
  range: DateRange;
  totalAppointments: number;
  totalRevenue: number;
  departments: {
    id: string;
    name: string;
    appointments: number;
    revenue: number;
  }[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type AppointmentStatus =
  'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Appointment {
  id: string;
  type: 'VISIT' | 'CONSULTATION';
  status: AppointmentStatus;
  scheduledAt: string;
  endsAt: string;
  patient: {
    id: string;
    code: string;
    name: string;
    gender: 'MALE' | 'FEMALE';
  };
  doctor: {
    id: string;
    name: string;
    department: { id: string; name: string };
  };
}

export interface AppointmentsPage {
  range: DateRange;
  data: Appointment[];
  meta: PaginationMeta;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  availability: 'AVAILABLE' | 'UNAVAILABLE';
  department: { id: string; name: string };
  appointmentsInRange: number;
}

export interface DoctorsPage {
  range: DateRange;
  data: Doctor[];
  meta: PaginationMeta;
}
