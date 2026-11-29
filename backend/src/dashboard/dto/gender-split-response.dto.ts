import { ApiProperty } from '@nestjs/swagger';
import { DateRangeDto } from '../../common/dto/date-range.dto';

export class GenderShareDto {
  @ApiProperty({ example: 62 })
  count!: number;

  @ApiProperty({
    example: 51.7,
    description: 'Share of patients seen in the range (1 decimal)',
  })
  percent!: number;
}

export class GenderSplitResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({
    example: 120,
    description: 'Distinct patients seen in the range',
  })
  totalPatients!: number;

  @ApiProperty({ type: GenderShareDto })
  male!: GenderShareDto;

  @ApiProperty({ type: GenderShareDto })
  female!: GenderShareDto;
}
