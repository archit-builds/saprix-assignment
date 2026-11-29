/**
 * Hospital isolation: an admin can only ever read their own hospital's data.
 *
 * Three layers are checked:
 * 1. The JWT guard takes hospitalId only from a token signed with our secret.
 * 2. The global validation pipe rejects any hospitalId sent in the query.
 * 3. Every service query is scoped to the hospitalId it is given (from the token),
 *    even if a hospitalId were smuggled into the query object.
 */
import {
  ArgumentMetadata,
  BadRequestException,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Prisma, Role } from '@prisma/client';
import { AppointmentsService } from './appointments/appointments.service';
import { AppointmentsQueryDto } from './appointments/dto/appointments-query.dto';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from './auth/interfaces/auth-user.interface';
import { DateRangeQueryDto } from './common/dto/date-range-query.dto';
import { PaginatedDateRangeQueryDto } from './common/dto/pagination.dto';
import { createValidationPipe } from './config/validation-pipe';
import { DashboardService } from './dashboard/dashboard.service';
import { TopDepartmentsQueryDto } from './dashboard/dto/top-departments.dto';
import { DoctorsService } from './doctors/doctors.service';
import { PrismaService } from './prisma/prisma.service';

const HOSPITAL_A = '11111111-1111-4111-8111-111111111111';
const HOSPITAL_B = '22222222-2222-4222-8222-222222222222';
const SECRET = 'test-secret-that-is-at-least-32-characters';

/** A query object with another hospital's id smuggled in, as if validation were bypassed. */
function withForeignHospital<T extends object>(query: T): T {
  return Object.assign(query, { hospitalId: HOSPITAL_B });
}

describe('Hospital isolation', () => {
  describe('JwtAuthGuard', () => {
    const jwt = new JwtService({ secret: SECRET });
    const guard = new JwtAuthGuard(jwt, {
      getAllAndOverride: () => false,
    } as unknown as Reflector);

    const contextFor = (request: Partial<AuthenticatedRequest>) =>
      ({
        getHandler: () => undefined,
        getClass: () => undefined,
        switchToHttp: () => ({ getRequest: () => request }),
      }) as unknown as ExecutionContext;

    const requestWith = (token?: string) =>
      ({
        headers: token ? { authorization: `Bearer ${token}` } : {},
        query: { hospitalId: HOSPITAL_B },
      }) as unknown as AuthenticatedRequest;

    it('sets the hospitalId from the verified token, never from the request', async () => {
      const token = await jwt.signAsync({
        sub: 'admin-a',
        hospitalId: HOSPITAL_A,
        role: Role.ADMIN,
      });
      const request = requestWith(token);

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user.hospitalId).toBe(HOSPITAL_A);
    });

    it('rejects a token for another hospital signed with a different secret', async () => {
      const forged = await new JwtService({
        secret: 'attacker-secret-that-is-also-32-chars-long',
      }).signAsync({ sub: 'x', hospitalId: HOSPITAL_B, role: Role.ADMIN });

      await expect(
        guard.canActivate(contextFor(requestWith(forged))),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects a token whose payload was edited to another hospital', async () => {
      const token = await jwt.signAsync({
        sub: 'admin-a',
        hospitalId: HOSPITAL_A,
        role: Role.ADMIN,
      });
      const [header, , signature] = token.split('.');
      const tamperedPayload = Buffer.from(
        JSON.stringify({
          sub: 'admin-a',
          hospitalId: HOSPITAL_B,
          role: 'ADMIN',
        }),
      ).toString('base64url');

      await expect(
        guard.canActivate(
          contextFor(requestWith(`${header}.${tamperedPayload}.${signature}`)),
        ),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects requests without a token', async () => {
      await expect(
        guard.canActivate(contextFor(requestWith())),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('Global validation pipe', () => {
    const pipe = createValidationPipe();

    it.each([
      ['dashboard', DateRangeQueryDto],
      ['top departments', TopDepartmentsQueryDto],
      ['appointments', AppointmentsQueryDto],
      ['doctors', PaginatedDateRangeQueryDto],
    ])('rejects a hospitalId query parameter on %s', async (_, metatype) => {
      const metadata: ArgumentMetadata = { type: 'query', metatype };

      await expect(
        pipe.transform({ hospitalId: HOSPITAL_B }, metadata),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('Services scope every query to the given hospital', () => {
    /** Raw SQL queries captured from $queryRaw, rebuilt as Prisma.Sql for inspection. */
    let rawQueries: Prisma.Sql[];
    let prisma: {
      $queryRaw: jest.Mock;
      $transaction: jest.Mock;
      patient: { groupBy: jest.Mock; count: jest.Mock };
      appointment: { findMany: jest.Mock; count: jest.Mock };
      doctor: { findMany: jest.Mock; count: jest.Mock };
    };

    beforeEach(() => {
      rawQueries = [];
      prisma = {
        $queryRaw: jest.fn(
          (strings: TemplateStringsArray, ...values: unknown[]) => {
            const query = Prisma.sql(strings, ...(values as Prisma.Sql[]));
            rawQueries.push(query);
            // Totals queries are destructured as a single row; others may be empty.
            if (query.sql.includes('current_appointments'))
              return Promise.resolve([
                {
                  current_appointments: 0,
                  previous_appointments: 0,
                  current_patients: 0,
                  previous_patients: 0,
                  current_doctors: 0,
                  previous_doctors: 0,
                },
              ]);
            if (query.sql.includes('current_revenue'))
              return Promise.resolve([
                { current_revenue: 0, previous_revenue: 0 },
              ]);
            return Promise.resolve([]);
          },
        ),
        $transaction: jest.fn((operations: Promise<unknown>[]) =>
          Promise.all(operations),
        ),
        patient: {
          groupBy: jest.fn().mockResolvedValue([]),
          count: jest.fn().mockResolvedValue(0),
        },
        appointment: {
          findMany: jest.fn().mockResolvedValue([]),
          count: jest.fn().mockResolvedValue(0),
        },
        doctor: {
          findMany: jest.fn().mockResolvedValue([]),
          count: jest.fn().mockResolvedValue(0),
        },
      };
    });

    const asPrisma = () => prisma as unknown as PrismaService;

    /** Every raw query must filter by hospital_id and bind only hospital A's id. */
    const expectRawQueriesScopedToA = () => {
      expect(rawQueries.length).toBeGreaterThan(0);
      for (const query of rawQueries) {
        expect(query.text).toMatch(/hospital_id = \$\d+::uuid/);
        expect(query.values).toContain(HOSPITAL_A);
        expect(query.values).not.toContain(HOSPITAL_B);
      }
    };

    describe('DashboardService', () => {
      const service = () => new DashboardService(asPrisma());

      it('summary', async () => {
        await service().getSummary(
          HOSPITAL_A,
          withForeignHospital(new DateRangeQueryDto()),
        );
        expectRawQueriesScopedToA();
      });

      it('patient stats', async () => {
        await service().getPatientStats(
          HOSPITAL_A,
          withForeignHospital(new DateRangeQueryDto()),
        );
        expectRawQueriesScopedToA();
      });

      it('top departments', async () => {
        await service().getTopDepartments(
          HOSPITAL_A,
          withForeignHospital(new TopDepartmentsQueryDto()),
        );
        expectRawQueriesScopedToA();
      });

      it('gender split', async () => {
        await service().getGenderSplit(
          HOSPITAL_A,
          withForeignHospital(new DateRangeQueryDto()),
        );

        const [args] = prisma.patient.groupBy.mock.calls[0] as [
          Prisma.PatientGroupByArgs,
        ];
        expect(args.where?.hospitalId).toBe(HOSPITAL_A);
        expect(args.where?.appointments).toMatchObject({
          some: { hospitalId: HOSPITAL_A },
        });

        const [countArgs] = prisma.patient.count.mock.calls[0] as [
          Prisma.PatientCountArgs,
        ];
        expect(countArgs.where?.hospitalId).toBe(HOSPITAL_A);
      });
    });

    it('AppointmentsService', async () => {
      await new AppointmentsService(asPrisma()).findLatest(
        HOSPITAL_A,
        withForeignHospital(new AppointmentsQueryDto()),
      );

      const [findArgs] = prisma.appointment.findMany.mock.calls[0] as [
        Prisma.AppointmentFindManyArgs,
      ];
      const [countArgs] = prisma.appointment.count.mock.calls[0] as [
        Prisma.AppointmentCountArgs,
      ];
      expect(findArgs.where?.hospitalId).toBe(HOSPITAL_A);
      expect(countArgs.where?.hospitalId).toBe(HOSPITAL_A);
    });

    it('DoctorsService', async () => {
      await new DoctorsService(asPrisma()).findAll(
        HOSPITAL_A,
        withForeignHospital(new PaginatedDateRangeQueryDto()),
      );

      const [findArgs] = prisma.doctor.findMany.mock.calls[0] as [
        Prisma.DoctorFindManyArgs,
      ];
      const [countArgs] = prisma.doctor.count.mock.calls[0] as [
        Prisma.DoctorCountArgs,
      ];
      expect(findArgs.where?.hospitalId).toBe(HOSPITAL_A);
      expect(countArgs.where?.hospitalId).toBe(HOSPITAL_A);
    });
  });
});
