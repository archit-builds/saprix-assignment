import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  fetchAppointments,
  fetchDoctors,
  fetchGenderSplit,
  fetchPatientStats,
  fetchSummary,
  fetchTopDepartments,
  type AppointmentsParams,
} from './api';
import type { DateRange } from './types';

/**
 * Every query key includes the date range, so changing the range refetches
 * every widget. The cache is cleared on sign-in/sign-out (see AuthProvider).
 */
const keys = {
  summary: (range: DateRange) => ['dashboard', 'summary', range] as const,
  patientStats: (range: DateRange) =>
    ['dashboard', 'patient-stats', range] as const,
  genderSplit: (range: DateRange) =>
    ['dashboard', 'gender-split', range] as const,
  topDepartments: (range: DateRange, limit: number) =>
    ['dashboard', 'top-departments', range, limit] as const,
  appointments: (params: AppointmentsParams) =>
    ['appointments', params] as const,
  doctors: (range: DateRange, limit: number) =>
    ['doctors', range, limit] as const,
};

export const useSummary = (range: DateRange) =>
  useQuery({
    queryKey: keys.summary(range),
    queryFn: ({ signal }) => fetchSummary(range, signal),
  });

export const usePatientStats = (range: DateRange) =>
  useQuery({
    queryKey: keys.patientStats(range),
    queryFn: ({ signal }) => fetchPatientStats(range, signal),
  });

export const useGenderSplit = (range: DateRange) =>
  useQuery({
    queryKey: keys.genderSplit(range),
    queryFn: ({ signal }) => fetchGenderSplit(range, signal),
  });

export const useTopDepartments = (range: DateRange, limit: number) =>
  useQuery({
    queryKey: keys.topDepartments(range, limit),
    queryFn: ({ signal }) => fetchTopDepartments(range, limit, signal),
  });

export const useAppointments = (params: AppointmentsParams) =>
  useQuery({
    queryKey: keys.appointments(params),
    queryFn: ({ signal }) => fetchAppointments(params, signal),
    // Keep the current page visible while the next page loads.
    placeholderData: keepPreviousData,
  });

export const useDoctors = (range: DateRange, limit: number) =>
  useQuery({
    queryKey: keys.doctors(range, limit),
    queryFn: ({ signal }) => fetchDoctors(range, limit, signal),
  });
