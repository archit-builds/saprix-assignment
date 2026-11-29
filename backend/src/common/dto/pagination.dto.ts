import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { DateRangeQueryDto } from './date-range-query.dto';

export const MAX_PAGE_SIZE = 100;

/** Date range + page-based pagination for list endpoints. */
export class PaginatedDateRangeQueryDto extends DateRangeQueryDto {
  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ minimum: 1, maximum: MAX_PAGE_SIZE, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  limit: number = 10;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;

  @ApiProperty({ example: 213 })
  total!: number;

  @ApiProperty({ example: 22 })
  totalPages!: number;
}

export function paginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMetaDto {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}
