import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginationMeta } from '../common/dto/pagination.dto';
import { resolveDateRange } from '../common/utils/date-range';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentsQueryDto } from './dto/appointments-query.dto';
import { AppointmentsResponseDto } from './dto/appointments-response.dto';

const APPOINTMENT_SELECT = {
  id: true,
  type: true,
  status: true,
  scheduledAt: true,
  endsAt: true,
  patient: { select: { id: true, code: true, name: true, gender: true } },
  doctor: {
    select: {
      id: true,
      name: true,
      department: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.AppointmentSelect;

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Latest appointments of the admin's hospital in the range, newest first. */
  async findLatest(
    hospitalId: string,
    query: AppointmentsQueryDto,
  ): Promise<AppointmentsResponseDto> {
    const range = resolveDateRange(query);
    const { page, limit, status } = query;

    const where: Prisma.AppointmentWhereInput = {
      hospitalId,
      scheduledAt: { gte: range.start, lt: range.end },
      ...(status && { status }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        select: APPOINTMENT_SELECT,
        orderBy: [{ scheduledAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      range: { from: range.from, to: range.to },
      data,
      meta: paginationMeta(page, limit, total),
    };
  }
}
