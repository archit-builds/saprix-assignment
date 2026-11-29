/** One patient seen on one day, with the day of their first appointment ever. */
export interface PatientVisit {
  patientId: string;
  /** YYYY-MM-DD */
  day: string;
  /** YYYY-MM-DD of the patient's first appointment ever at this hospital. */
  firstVisitDay: string;
}

export interface DailyPatientCounts {
  date: string;
  newPatients: number;
  oldPatients: number;
}

export interface PatientClassification {
  days: DailyPatientCounts[];
  /** Distinct patients seen in the range. */
  totalPatients: number;
  /** Distinct patients whose first appointment ever falls inside the range. */
  newPatients: number;
  /** Distinct patients seen in the range who had visited before it. */
  oldPatients: number;
}

/**
 * A patient is "new" on a day if their first appointment ever falls on that day;
 * on any other day they are "old". Each patient is counted at most once per day.
 * Every day of the range is present in the result, with zeros when nobody came.
 */
export function classifyPatientVisits(
  days: string[],
  visits: PatientVisit[],
): PatientClassification {
  const byDay = new Map(
    days.map((day) => [
      day,
      { new: new Set<string>(), old: new Set<string>() },
    ]),
  );
  const seen = new Set<string>();
  const newInRange = new Set<string>();

  for (const visit of visits) {
    const bucket = byDay.get(visit.day);
    if (!bucket) continue;

    seen.add(visit.patientId);
    if (visit.day === visit.firstVisitDay) {
      bucket.new.add(visit.patientId);
      newInRange.add(visit.patientId);
    } else {
      bucket.old.add(visit.patientId);
    }
  }

  return {
    days: days.map((date) => {
      const bucket = byDay.get(date)!;
      return {
        date,
        newPatients: bucket.new.size,
        oldPatients: bucket.old.size,
      };
    }),
    totalPatients: seen.size,
    newPatients: newInRange.size,
    oldPatients: seen.size - newInRange.size,
  };
}
