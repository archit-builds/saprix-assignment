import { apiRequest } from '../../lib/api-client';
import type {
  AppointmentStatus,
  AppointmentsPage,
  DateRange,
  DoctorsPage,
  GenderSplit,
  PatientStats,
  Summary,
  TopDepartments,
} from './types';

export const fetchSummary = (range: DateRange, signal?: AbortSignal) =>
  apiRequest<Summary>('/dashboard/summary', { params: { ...range }, signal });

export const fetchPatientStats = (range: DateRange, signal?: AbortSignal) =>
  apiRequest<PatientStats>('/dashboard/patient-stats', {
    params: { ...range },
    signal,
  });

export const fetchGenderSplit = (range: DateRange, signal?: AbortSignal) =>
  apiRequest<GenderSplit>('/dashboard/gender-split', {
    params: { ...range },
    signal,
  });

export const fetchTopDepartments = (
  range: DateRange,
  limit: number,
  signal?: AbortSignal,
) =>
  apiRequest<TopDepartments>('/dashboard/top-departments', {
    params: { ...range, limit },
    signal,
  });

export interface AppointmentsParams extends DateRange {
  page: number;
  limit: number;
  status?: AppointmentStatus;
}

export const fetchAppointments = (
  params: AppointmentsParams,
  signal?: AbortSignal,
) =>
  apiRequest<AppointmentsPage>('/appointments', {
    params: { ...params },
    signal,
  });

export const fetchDoctors = (
  range: DateRange,
  limit: number,
  signal?: AbortSignal,
) =>
  apiRequest<DoctorsPage>('/doctors', {
    params: { ...range, page: 1, limit },
    signal,
  });
