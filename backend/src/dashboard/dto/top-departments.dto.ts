import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { DateRangeDto } from '../../common/dto/date-range.dto';
import { DateRangeQueryDto } from '../../common/dto/date-range-query.dto';

export class TopDepartmentsQueryDto extends DateRangeQueryDto {
  @ApiPropertyOptional({ minimum: 1, maximum: 50, default: 6 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 6;
}

export class TopDepartmentDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Cardiology' })
  name!: string;

  @ApiProperty({ example: 42 })
  appointments!: number;

  @ApiProperty({
    example: 51250.5,
    description: 'Successful transaction amounts',
  })
  revenue!: number;
}

export class TopDepartmentsResponseDto {
  @ApiProperty({ type: DateRangeDto })
  range!: DateRangeDto;

  @ApiProperty({
    example: 300,
    description: 'Appointments across all departments',
  })
  totalAppointments!: number;

  @ApiProperty({
    example: 254300,
    description: 'Revenue across all departments',
  })
  totalRevenue!: number;

  @ApiProperty({
    type: [TopDepartmentDto],
    description: 'Sorted by appointment count, highest first',
  })
  departments!: TopDepartmentDto[];
}
