import { Injectable } from '@nestjs/common';
import {
  PaginatedDateRangeQueryDto,
  paginationMeta,
} from '../common/dto/pagination.dto';
import { resolveDateRange } from '../common/utils/date-range';
import { PrismaService } from '../prisma/prisma.service';
import { DoctorsResponseDto } from './dto/doctors-response.dto';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Doctors of the admin's hospital with department, availability and appointment count in the range. */
  async findAll(
    hospitalId: string,
    query: PaginatedDateRangeQueryDto,
  ): Promise<DoctorsResponseDto> {
    const range = resolveDateRange(query);
    const { page, limit } = query;
    const where = { hospitalId };

    const [doctors, total] = await this.prisma.$transaction([
      this.prisma.doctor.findMany({
        where,
        select: {
          id: true,
          name: true,
          specialization: true,
          availability: true,
          department: { select: { id: true, name: true } },
          _count: {
            select: {
              appointments: {
                where: { scheduledAt: { gte: range.start, lt: range.end } },
              },
            },
          },
        },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return {
      range: { from: range.from, to: range.to },
      data: doctors.map(({ _count, ...doctor }) => ({
        ...doctor,
        appointmentsInRange: _count.appointments,
      })),
      meta: paginationMeta(page, limit, total),
    };
  }
}
