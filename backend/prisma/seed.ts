/**
 * Seeds 2 hospitals, each with 1 admin, 8 departments, 15 doctors, 150 patients,
 * 300 appointments over the last 60 days, plus transactions and patient reports.
 *
 * The seed is deterministic (fixed faker seed) and idempotent (clears all data first).
 * Dates are generated in UTC; "today" is the last day of the 60-day window.
 */
import { faker } from '@faker-js/faker';
import {
  AppointmentStatus,
  AppointmentType,
  DoctorAvailability,
  Gender,
  Prisma,
  PrismaClient,
  ReportType,
  Role,
  TransactionStatus,
} from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const DAYS = 60;
const PATIENTS_PER_HOSPITAL = 150;
const DOCTORS_PER_HOSPITAL = 15;
const APPOINTMENTS_PER_HOSPITAL = 300;
const ADMIN_PASSWORD = 'Admin@123';
const APPOINTMENT_DURATIONS_MINUTES = [30, 45, 60];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const HOSPITALS = [
  { name: 'CityCare General Hospital', adminEmail: 'admin@citycare.test' },
  { name: 'Sunrise Medical Center', adminEmail: 'admin@sunrise.test' },
];

/** Department name -> [doctor specialization, consultation fee range]. */
const DEPARTMENTS: Record<string, [string, number, number]> = {
  Cardiology: ['Cardiologist', 1200, 2500],
  Neurology: ['Neurologist', 1200, 2400],
  Orthopedics: ['Orthopedic Surgeon', 900, 2000],
  Pediatrics: ['Pediatrician', 500, 1200],
  Dermatology: ['Dermatologist', 600, 1400],
  Oncology: ['Oncologist', 1500, 3000],
  Gynecology: ['Gynecologist', 800, 1800],
  'General Medicine': ['General Physician', 400, 900],
};

const REPORT_TITLES: Record<ReportType, string[]> = {
  LAB: ['Complete Blood Count', 'Lipid Profile', 'Blood Sugar Test'],
  RADIOLOGY: ['Chest X-Ray', 'MRI Scan', 'CT Scan'],
  PRESCRIPTION: ['Prescription'],
  DISCHARGE_SUMMARY: ['Discharge Summary'],
};

const startOfUtcDay = (date: Date): Date =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );

/** Random clinic-hours time (09:00–17:45, 15-minute slots) on the given UTC day. */
const randomSlotOn = (day: Date): Date => {
  const hour = faker.number.int({ min: 9, max: 17 });
  const minute = faker.helpers.arrayElement([0, 15, 30, 45]);
  return new Date(day.getTime() + (hour * 60 + minute) * 60 * 1000);
};

/** "First Last" without the random prefixes/suffixes faker's fullName() can add. */
const personName = (sex?: 'male' | 'female'): string =>
  `${faker.person.firstName(sex)} ${faker.person.lastName()}`;

const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * 60 * 1000);

async function clearDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.transaction.deleteMany(),
    prisma.patientReport.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.patient.deleteMany(),
    prisma.doctor.deleteMany(),
    prisma.department.deleteMany(),
    prisma.user.deleteMany(),
    prisma.hospital.deleteMany(),
  ]);
}

async function seedHospital(
  name: string,
  adminEmail: string,
  passwordHash: string,
): Promise<void> {
  const now = new Date();
  const today = startOfUtcDay(now);
  const windowStart = new Date(today.getTime() - (DAYS - 1) * MS_PER_DAY);
  const dayAt = (index: number) =>
    new Date(windowStart.getTime() + index * MS_PER_DAY);

  const hospital = await prisma.hospital.create({ data: { name } });
  const hospitalId = hospital.id;

  await prisma.user.create({
    data: {
      hospitalId,
      name: `${name} Admin`,
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
    },
  });

  // Departments
  const departments = Object.keys(DEPARTMENTS).map((deptName) => ({
    id: faker.string.uuid(),
    hospitalId,
    name: deptName,
  }));
  await prisma.department.createMany({ data: departments });

  // Doctors: round-robin across departments so every department has at least one.
  const doctors = Array.from({ length: DOCTORS_PER_HOSPITAL }, (_, i) => {
    const department = departments[i % departments.length];
    return {
      id: faker.string.uuid(),
      hospitalId,
      departmentId: department.id,
      name: `Dr. ${personName()}`,
      specialization: DEPARTMENTS[department.name][0],
      availability: faker.helpers.weightedArrayElement([
        { weight: 75, value: DoctorAvailability.AVAILABLE },
        { weight: 25, value: DoctorAvailability.UNAVAILABLE },
      ]),
    };
  });
  await prisma.doctor.createMany({ data: doctors });
  const departmentNameById = new Map(departments.map((d) => [d.id, d.name]));

  // Patients
  const patients = Array.from({ length: PATIENTS_PER_HOSPITAL }, (_, i) => {
    const gender = faker.helpers.weightedArrayElement([
      { weight: 52, value: Gender.MALE },
      { weight: 48, value: Gender.FEMALE },
    ]);
    return {
      id: faker.string.uuid(),
      hospitalId,
      code: `PT${String(i + 1).padStart(4, '0')}`,
      name: personName(gender === Gender.MALE ? 'male' : 'female'),
      gender,
      dateOfBirth: faker.date.birthdate({ min: 1, max: 85, mode: 'age' }),
      phone: faker.phone.number({ style: 'international' }),
    };
  });

  /** Future slots are scheduled, ongoing ones in progress, past ones completed or cancelled. */
  function statusFor(scheduledAt: Date, endsAt: Date): AppointmentStatus {
    if (scheduledAt > now) return AppointmentStatus.SCHEDULED;
    if (endsAt > now) return AppointmentStatus.IN_PROGRESS;
    return faker.helpers.weightedArrayElement([
      { weight: 85, value: AppointmentStatus.COMPLETED },
      { weight: 15, value: AppointmentStatus.CANCELLED },
    ]);
  }

  function buildAppointment(
    hId: string,
    patientId: string,
    scheduledAt: Date,
  ): Prisma.AppointmentCreateManyInput {
    const endsAt = addMinutes(
      scheduledAt,
      faker.helpers.arrayElement(APPOINTMENT_DURATIONS_MINUTES),
    );
    return {
      id: faker.string.uuid(),
      hospitalId: hId,
      patientId,
      doctorId: faker.helpers.arrayElement(doctors).id,
      type: faker.helpers.weightedArrayElement([
        { weight: 60, value: AppointmentType.CONSULTATION },
        { weight: 40, value: AppointmentType.VISIT },
      ]),
      scheduledAt,
      endsAt,
      status: statusFor(scheduledAt, endsAt),
      createdAt: addMinutes(
        scheduledAt,
        -faker.number.int({ min: 60, max: 7 * 24 * 60 }),
      ),
    };
  }

  // Appointments: every patient gets a first visit inside the window,
  // the remaining appointments are follow-ups on a later day.
  const appointments: Prisma.AppointmentCreateManyInput[] = [];
  const firstVisitDay = new Map<string, number>();

  for (const patient of patients) {
    const dayIndex = faker.number.int({ min: 0, max: DAYS - 1 });
    firstVisitDay.set(patient.id, dayIndex);
    appointments.push(
      buildAppointment(hospitalId, patient.id, randomSlotOn(dayAt(dayIndex))),
    );
  }

  const followUpCandidates = patients.filter(
    (p) => (firstVisitDay.get(p.id) ?? DAYS) < DAYS - 1,
  );
  while (appointments.length < APPOINTMENTS_PER_HOSPITAL) {
    const patient = faker.helpers.arrayElement(followUpCandidates);
    const firstDay = firstVisitDay.get(patient.id) ?? 0;
    const dayIndex = faker.number.int({ min: firstDay + 1, max: DAYS - 1 });
    appointments.push(
      buildAppointment(hospitalId, patient.id, randomSlotOn(dayAt(dayIndex))),
    );
  }

  // Patient createdAt = registration time, just before their first appointment.
  const firstAppointmentAt = new Map<string, Date>();
  for (const a of appointments) {
    const at = a.scheduledAt as Date;
    const current = firstAppointmentAt.get(a.patientId);
    if (!current || at < current) firstAppointmentAt.set(a.patientId, at);
  }
  await prisma.patient.createMany({
    data: patients.map((p) => ({
      ...p,
      createdAt: addMinutes(firstAppointmentAt.get(p.id) ?? now, -60),
    })),
  });
  await prisma.appointment.createMany({ data: appointments });

  // Transactions and reports only for completed appointments.
  const doctorById = new Map(doctors.map((d) => [d.id, d]));
  const transactions: Prisma.TransactionCreateManyInput[] = [];
  const reports: Prisma.PatientReportCreateManyInput[] = [];

  for (const appointment of appointments) {
    if (appointment.status !== AppointmentStatus.COMPLETED) continue;
    const scheduledAt = appointment.scheduledAt as Date;
    const doctor = doctorById.get(appointment.doctorId)!;
    const deptName = departmentNameById.get(doctor.departmentId)!;
    const [, minFee, maxFee] = DEPARTMENTS[deptName];

    transactions.push({
      hospitalId,
      patientId: appointment.patientId,
      appointmentId: appointment.id,
      amount: faker.number.int({ min: minFee / 50, max: maxFee / 50 }) * 50,
      status: faker.helpers.weightedArrayElement([
        { weight: 88, value: TransactionStatus.SUCCESS },
        { weight: 7, value: TransactionStatus.PENDING },
        { weight: 5, value: TransactionStatus.FAILED },
      ]),
      createdAt: addMinutes(scheduledAt, 30),
    });

    if (faker.datatype.boolean({ probability: 0.4 })) {
      const type = faker.helpers.enumValue(ReportType);
      reports.push({
        hospitalId,
        patientId: appointment.patientId,
        appointmentId: appointment.id,
        type,
        title: faker.helpers.arrayElement(REPORT_TITLES[type]),
        createdAt: addMinutes(scheduledAt, 120),
      });
    }
  }

  await prisma.transaction.createMany({ data: transactions });
  await prisma.patientReport.createMany({ data: reports });

  console.log(
    `Seeded "${name}": ${patients.length} patients, ${doctors.length} doctors, ` +
      `${appointments.length} appointments, ${transactions.length} transactions, ${reports.length} reports`,
  );
}

async function main(): Promise<void> {
  faker.seed(42);
  const passwordHash = await hash(ADMIN_PASSWORD, 10);

  await clearDatabase();
  for (const { name, adminEmail } of HOSPITALS) {
    await seedHospital(name, adminEmail, passwordHash);
  }

  console.log('\nAdmin logins (password for both: %s)', ADMIN_PASSWORD);
  HOSPITALS.forEach((h) => console.log(`  ${h.adminEmail}  ->  ${h.name}`));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
