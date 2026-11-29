import { classifyPatientVisits, PatientVisit } from './patient-classification';

const DAYS = ['2026-11-01', '2026-11-02', '2026-11-03'];

const visit = (
  patientId: string,
  day: string,
  firstVisitDay: string,
): PatientVisit => ({ patientId, day, firstVisitDay });

describe('classifyPatientVisits (new vs old patients)', () => {
  it('counts a patient as new on the day of their first appointment ever', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-02', '2026-11-02'),
    ]);

    expect(result.days[1]).toEqual({
      date: '2026-11-02',
      newPatients: 1,
      oldPatients: 0,
    });
  });

  it('counts a patient whose first appointment was before the range as old', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-01', '2026-09-15'),
    ]);

    expect(result.days[0]).toMatchObject({ newPatients: 0, oldPatients: 1 });
    expect(result.newPatients).toBe(0);
    expect(result.oldPatients).toBe(1);
  });

  it('counts the same patient as new on the first day and old on a later return', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-01', '2026-11-01'),
      visit('p1', '2026-11-03', '2026-11-01'),
    ]);

    expect(result.days[0]).toMatchObject({ newPatients: 1, oldPatients: 0 });
    expect(result.days[2]).toMatchObject({ newPatients: 0, oldPatients: 1 });
    // In range totals, a patient is counted once: as new, since they first came in the range.
    expect(result.totalPatients).toBe(1);
    expect(result.newPatients).toBe(1);
    expect(result.oldPatients).toBe(0);
  });

  it('counts a patient only once per day even with several appointments', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-02', '2026-11-02'),
      visit('p1', '2026-11-02', '2026-11-02'),
      visit('p2', '2026-11-02', '2026-10-01'),
      visit('p2', '2026-11-02', '2026-10-01'),
    ]);

    expect(result.days[1]).toMatchObject({ newPatients: 1, oldPatients: 1 });
  });

  it('returns every day of the range, with zeros for days without visits', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-02', '2026-11-02'),
    ]);

    expect(result.days).toEqual([
      { date: '2026-11-01', newPatients: 0, oldPatients: 0 },
      { date: '2026-11-02', newPatients: 1, oldPatients: 0 },
      { date: '2026-11-03', newPatients: 0, oldPatients: 0 },
    ]);
  });

  it('ignores visits outside the range', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-10-31', '2026-10-31'),
    ]);

    expect(result.totalPatients).toBe(0);
    expect(result.days.every((d) => d.newPatients + d.oldPatients === 0)).toBe(
      true,
    );
  });

  it('computes distinct totals across the range', () => {
    const result = classifyPatientVisits(DAYS, [
      visit('p1', '2026-11-01', '2026-11-01'), // new in range
      visit('p2', '2026-11-01', '2026-08-01'), // returning
      visit('p2', '2026-11-03', '2026-08-01'), // returning again
      visit('p3', '2026-11-03', '2026-11-03'), // new in range
    ]);

    expect(result.totalPatients).toBe(3);
    expect(result.newPatients).toBe(2);
    expect(result.oldPatients).toBe(1);
  });
});
