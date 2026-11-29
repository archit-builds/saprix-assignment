import { ApiProperty } from '@nestjs/swagger';
import { DateRangeDto } from '../../common/dto/date-range.dto';

export class TrendPointDto {
  @ApiProperty({ example: '2026-11-29' })
  date!: string;

  @ApiProperty({ example: 12 })
  value!: number;
}

export class MetricDto {
  @ApiProperty({ example: 108, description: 'Value for the selected range' })
  value!: number;

  @ApiProperty({
    example: 90,
    description: 'Value for the previous period of the same length',
  })
  previous!: number;

  @ApiProperty({
    example: 20,
    nullable: true,
    type: Number,
    description:
      '% change vs previous period (1 decimal). null when previous is 0 and current is not.',
  })
  changePercent!: number | null;

  @ApiProperty({
    type: [TrendPointDto],
    description: 'Daily values for the sparkline',
  })
  trend!: TrendPointDto[];
}

export class SummaryResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({ type: DateRangeDto })
  previousRange!: DateRangeDto;

  @ApiProperty({
    type: MetricDto,
    description: 'Distinct patients with an appointment',
  })
  patients!: MetricDto;

  @ApiProperty({ type: MetricDto, description: 'Number of appointments' })
  appointments!: MetricDto;

  @ApiProperty({
    type: MetricDto,
    description: 'Distinct doctors with an appointment',
  })
  doctors!: MetricDto;

  @ApiProperty({
    type: MetricDto,
    description: 'Sum of successful transaction amounts',
  })
  transactions!: MetricDto;
}
