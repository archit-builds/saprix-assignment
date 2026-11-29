import { ApiProperty } from '@nestjs/swagger';
import { DoctorAvailability } from '@prisma/client';
import { DateRangeDto } from '../../common/dto/date-range.dto';
import { PaginationMetaDto } from '../../common/dto/pagination.dto';

class DoctorDepartmentDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Cardiology' })
  name!: string;
}

export class DoctorDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Dr. William Harrison' })
  name!: string;

  @ApiProperty({ example: 'Cardiologist' })
  specialization!: string;

  @ApiProperty({ enum: DoctorAvailability })
  availability!: DoctorAvailability;

  @ApiProperty({ type: DoctorDepartmentDto })
  department!: DoctorDepartmentDto;

  @ApiProperty({
    example: 14,
    description: 'Appointments in the selected range',
  })
  appointmentsInRange!: number;
}

export class DoctorsResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({ type: [DoctorDto], description: 'Sorted by name' })
  data!: DoctorDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
