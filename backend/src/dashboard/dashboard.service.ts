import { Injectable } from '@nestjs/common';
import { Gender } from '@prisma/client';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import {
  DateRange,
  eachDay,
  previousPeriod,
  resolveDateRange,
} from '../common/utils/date-range';
import {
  percentChange,
  percentShare,
  roundTo,
} from '../common/utils/percent-change';
import { sqlTimestamp, sqlUuid } from '../common/utils/sql';
import { PrismaService } from '../prisma/prisma.service';
import { GenderSplitResponseDto } from './dto/gender-split-response.dto';
import { PatientStatsResponseDto } from './dto/patient-stats-response.dto';
import { MetricDto, SummaryResponseDto } from './dto/summary-response.dto';
import {
  TopDepartmentsQueryDto,
  TopDepartmentsResponseDto,
} from './dto/top-departments.dto';
import { classifyPatientVisits } from './patient-classification';

interface AppointmentTotalsRow {
  current_appointments: number;
  previous_appointments: number;
  current_patients: number;
  previous_patients: number;
  current_doctors: number;
  previous_doctors: number;
}

interface RevenueTotalsRow {
  current_revenue: number;
  previous_revenue: number;
}

interface AppointmentTrendRow {
  day: string;
  appointments: number;
  patients: number;
  doctors: number;
}

interface RevenueTrendRow {
  day: string;
  revenue: number;
}

interface PatientVisitRow {
  patient_id: string;
  day: string;
  first_visit_day: string;
}

interface DepartmentRow {
  id: string;
  name: string;
  appointments: number;
  revenue: number;
}

/**
 * Dashboard aggregates. Every query is filtered by the `hospitalId` passed in,
 * which always comes from the authenticated admin's JWT, never from the request.
 *
 * Definitions (all within the selected range, all appointment statuses):
 * - patients: distinct patients with an appointment
 * - appointments: number of appointments
 * - doctors: distinct doctors with an appointment
 * - transactions: sum of SUCCESS transaction amounts
 */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(
    hospitalId: string,
    query: DateRangeQueryDto,
  ): Promise<SummaryResponseDto> {
    const range = resolveDateRange(query);
    const previous = previousPeriod(range);

    const [[totals], [revenue], appointmentTrend, revenueTrend] =
      await Promise.all([
        this.appointmentTotals(hospitalId, range, previous),
        this.revenueTotals(hospitalId, range, previous),
        this.appointmentTrend(hospitalId, range),
        this.revenueTrend(hospitalId, range),
      ]);

    const days = eachDay(range);
    const appointmentsByDay = new Map(appointmentTrend.map((r) => [r.day, r]));
    const revenueByDay = new Map(revenueTrend.map((r) => [r.day, r.revenue]));
    const trend = (valueFor: (day: string) => number) =>
      days.map((date) => ({ date, value: valueFor(date) }));

    return {
      range: { from: range.from, to: range.to },
      previousRange: { from: previous.from, to: previous.to },
      patients: metric(
        totals.current_patients,
        totals.previous_patients,
        trend((d) => appointmentsByDay.get(d)?.patients ?? 0),
      ),
      appointments: metric(
        totals.current_appointments,
        totals.previous_appointments,
        trend((d) => appointmentsByDay.get(d)?.appointments ?? 0),
      ),
      doctors: metric(
        totals.current_doctors,
        totals.previous_doctors,
        trend((d) => appointmentsByDay.get(d)?.doctors ?? 0),
      ),
      transactions: metric(
        roundTo(revenue.current_revenue, 2),
        roundTo(revenue.previous_revenue, 2),
        trend((d) => roundTo(revenueByDay.get(d) ?? 0, 2)),
      ),
    };
  }

  async getPatientStats(
    hospitalId: string,
    query: DateRangeQueryDto,
  ): Promise<PatientStatsResponseDto> {
    const range = resolveDateRange(query);
    const hospital = sqlUuid(hospitalId);

    // Distinct (patient, day) pairs in the range, each with the patient's
    // first appointment day across their whole history at this hospital.
    const rows = await this.prisma.$queryRaw<PatientVisitRow[]>`
      WITH visits AS (
        SELECT DISTINCT patient_id, to_char(scheduled_at, 'YYYY-MM-DD') AS day
        FROM appointments
        WHERE hospital_id = ${hospital}
          AND scheduled_at >= ${sqlTimestamp(range.start)}
          AND scheduled_at < ${sqlTimestamp(range.end)}
      ),
      first_visits AS (
        SELECT patient_id, to_char(MIN(scheduled_at), 'YYYY-MM-DD') AS first_visit_day
        FROM appointments
        WHERE hospital_id = ${hospital}
          AND patient_id IN (SELECT patient_id FROM visits)
        GROUP BY patient_id
      )
      SELECT v.patient_id, v.day, f.first_visit_day
      FROM visits v
      JOIN first_visits f ON f.patient_id = v.patient_id`;

    const result = classifyPatientVisits(
      eachDay(range),
      rows.map((r) => ({
        patientId: r.patient_id,
        day: r.day,
        firstVisitDay: r.first_visit_day,
      })),
    );

    return { range: { from: range.from, to: range.to }, ...result };
  }

  async getGenderSplit(
    hospitalId: string,
    query: DateRangeQueryDto,
  ): Promise<GenderSplitResponseDto> {
    const range = resolveDateRange(query);

    const [groups, registeredPatients] = await Promise.all([
      this.prisma.patient.groupBy({
        by: ['gender'],
        where: {
          hospitalId,
          appointments: {
            some: {
              hospitalId,
              scheduledAt: { gte: range.start, lt: range.end },
            },
          },
        },
        _count: { _all: true },
      }),
      // Patients registered at the hospital by the end of the range.
      this.prisma.patient.count({
        where: { hospitalId, createdAt: { lt: range.end } },
      }),
    ]);

    const countOf = (gender: Gender) =>
      groups.find((g) => g.gender === gender)?._count._all ?? 0;
    const male = countOf(Gender.MALE);
    const female = countOf(Gender.FEMALE);
    const total = male + female;

    return {
      range: { from: range.from, to: range.to },
      totalPatients: total,
      registeredPatients,
      visitRatePercent: percentShare(total, registeredPatients),
      male: { count: male, percent: percentShare(male, total) },
      female: { count: female, percent: percentShare(female, total) },
    };
  }

  async getTopDepartments(
    hospitalId: string,
    query: TopDepartmentsQueryDto,
  ): Promise<TopDepartmentsResponseDto> {
    const range = resolveDateRange(query);
    const hospital = sqlUuid(hospitalId);
    const start = sqlTimestamp(range.start);
    const end = sqlTimestamp(range.end);

    // All departments of the hospital (a handful), so totals cover every department.
    const rows = await this.prisma.$queryRaw<DepartmentRow[]>`
      SELECT d.id, d.name,
        COALESCE(ap.appointments, 0)::int AS appointments,
        COALESCE(rv.revenue, 0)::float8 AS revenue
      FROM departments d
      LEFT JOIN (
        SELECT doc.department_id, COUNT(*) AS appointments
        FROM appointments a
        JOIN doctors doc ON doc.id = a.doctor_id
        WHERE a.hospital_id = ${hospital}
          AND a.scheduled_at >= ${start} AND a.scheduled_at < ${end}
        GROUP BY doc.department_id
      ) ap ON ap.department_id = d.id
      LEFT JOIN (
        SELECT doc.department_id, SUM(t.amount) AS revenue
        FROM transactions t
        JOIN appointments a ON a.id = t.appointment_id
        JOIN doctors doc ON doc.id = a.doctor_id
        WHERE t.hospital_id = ${hospital}
          AND t.status = 'SUCCESS'
          AND t.created_at >= ${start} AND t.created_at < ${end}
        GROUP BY doc.department_id
      ) rv ON rv.department_id = d.id
      WHERE d.hospital_id = ${hospital}
      ORDER BY appointments DESC, revenue DESC, d.name ASC`;

    const departments = rows.map((r) => ({
      ...r,
      revenue: roundTo(r.revenue, 2),
    }));

    return {
      range: { from: range.from, to: range.to },
      totalAppointments: departments.reduce(
        (sum, d) => sum + d.appointments,
        0,
      ),
      totalRevenue: roundTo(
        departments.reduce((sum, d) => sum + d.revenue, 0),
        2,
      ),
      departments: departments.slice(0, query.limit),
    };
  }

  /** Current and previous period counts in a single scan. */
  private appointmentTotals(
    hospitalId: string,
    range: DateRange,
    previous: DateRange,
  ): Promise<AppointmentTotalsRow[]> {
    const current = sqlTimestamp(range.start);
    return this.prisma.$queryRaw<AppointmentTotalsRow[]>`
      SELECT
        COUNT(*) FILTER (WHERE scheduled_at >= ${current})::int AS current_appointments,
        COUNT(*) FILTER (WHERE scheduled_at < ${current})::int AS previous_appointments,
        COUNT(DISTINCT patient_id) FILTER (WHERE scheduled_at >= ${current})::int AS current_patients,
        COUNT(DISTINCT patient_id) FILTER (WHERE scheduled_at < ${current})::int AS previous_patients,
        COUNT(DISTINCT doctor_id) FILTER (WHERE scheduled_at >= ${current})::int AS current_doctors,
        COUNT(DISTINCT doctor_id) FILTER (WHERE scheduled_at < ${current})::int AS previous_doctors
      FROM appointments
      WHERE hospital_id = ${sqlUuid(hospitalId)}
        AND scheduled_at >= ${sqlTimestamp(previous.start)}
        AND scheduled_at < ${sqlTimestamp(range.end)}`;
  }

  private revenueTotals(
    hospitalId: string,
    range: DateRange,
    previous: DateRange,
  ): Promise<RevenueTotalsRow[]> {
    const current = sqlTimestamp(range.start);
    return this.prisma.$queryRaw<RevenueTotalsRow[]>`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE created_at >= ${current}), 0)::float8 AS current_revenue,
        COALESCE(SUM(amount) FILTER (WHERE created_at < ${current}), 0)::float8 AS previous_revenue
      FROM transactions
      WHERE hospital_id = ${sqlUuid(hospitalId)}
        AND status = 'SUCCESS'
        AND created_at >= ${sqlTimestamp(previous.start)}
        AND created_at < ${sqlTimestamp(range.end)}`;
  }

  private appointmentTrend(
    hospitalId: string,
    range: DateRange,
  ): Promise<AppointmentTrendRow[]> {
    return this.prisma.$queryRaw<AppointmentTrendRow[]>`
      SELECT
        to_char(scheduled_at, 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS appointments,
        COUNT(DISTINCT patient_id)::int AS patients,
        COUNT(DISTINCT doctor_id)::int AS doctors
      FROM appointments
      WHERE hospital_id = ${sqlUuid(hospitalId)}
        AND scheduled_at >= ${sqlTimestamp(range.start)}
        AND scheduled_at < ${sqlTimestamp(range.end)}
      GROUP BY day`;
  }

  private revenueTrend(
    hospitalId: string,
    range: DateRange,
  ): Promise<RevenueTrendRow[]> {
    return this.prisma.$queryRaw<RevenueTrendRow[]>`
      SELECT
        to_char(created_at, 'YYYY-MM-DD') AS day,
        SUM(amount)::float8 AS revenue
      FROM transactions
      WHERE hospital_id = ${sqlUuid(hospitalId)}
        AND status = 'SUCCESS'
        AND created_at >= ${sqlTimestamp(range.start)}
        AND created_at < ${sqlTimestamp(range.end)}
      GROUP BY day`;
  }
}

function metric(
  value: number,
  previous: number,
  trend: MetricDto['trend'],
): MetricDto {
  return {
    value,
    previous,
    changePercent: percentChange(value, previous),
    trend,
  };
}
