import { ApiProperty } from '@nestjs/swagger';
import { AppointmentStatus, AppointmentType, Gender } from '@prisma/client';
import { DateRangeDto } from '../../common/dto/date-range.dto';
import { PaginationMetaDto } from '../../common/dto/pagination.dto';

class AppointmentPatientDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'PT0025' })
  code!: string;

  @ApiProperty({ example: 'James Carter' })
  name!: string;

  @ApiProperty({ enum: Gender })
  gender!: Gender;
}

class AppointmentDepartmentDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Cardiology' })
  name!: string;
}

class AppointmentDoctorDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Dr. Andrew Clark' })
  name!: string;

  @ApiProperty({ type: AppointmentDepartmentDto })
  department!: AppointmentDepartmentDto;
}

export class AppointmentDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: AppointmentType })
  type!: AppointmentType;

  @ApiProperty({ enum: AppointmentStatus })
  status!: AppointmentStatus;

  @ApiProperty({ example: '2026-11-29T09:00:00.000Z' })
  scheduledAt!: Date;

  @ApiProperty({ example: '2026-11-29T10:00:00.000Z' })
  endsAt!: Date;

  @ApiProperty({ type: AppointmentPatientDto })
  patient!: AppointmentPatientDto;

  @ApiProperty({ type: AppointmentDoctorDto })
  doctor!: AppointmentDoctorDto;
}

export class AppointmentsResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({ type: [AppointmentDto], description: 'Newest first' })
  data!: AppointmentDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
