import { ApiProperty } from '@nestjs/swagger';
import { DateRangeDto } from '../../common/dto/date-range.dto';

export class DailyPatientCountsDto {
  @ApiProperty({ example: '2026-11-29' })
  date!: string;

  @ApiProperty({
    example: 3,
    description: 'Patients whose first appointment ever is on this day',
  })
  newPatients!: number;

  @ApiProperty({
    example: 5,
    description: 'Patients seen this day who had visited before',
  })
  oldPatients!: number;
}

export class PatientStatsResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({
    example: 120,
    description: 'Distinct patients seen in the range',
  })
  totalPatients!: number;

  @ApiProperty({
    example: 70,
    description:
      'Distinct patients whose first appointment ever is in the range',
  })
  newPatients!: number;

  @ApiProperty({
    example: 50,
    description:
      'Distinct patients seen in the range who had visited before it',
  })
  oldPatients!: number;

  @ApiProperty({ type: [DailyPatientCountsDto] })
  days!: DailyPatientCountsDto[];
}
