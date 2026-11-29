import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsDateOnly } from '../validators/is-date-only.decorator';

/**
 * `from` / `to` accepted by every dashboard endpoint (inclusive, UTC days).
 * Cross-field rules (from <= to, max length) are applied by `resolveDateRange`.
 */
export class DateRangeQueryDto {
  @ApiPropertyOptional({
    example: '2026-10-31',
    description:
      'First day (inclusive, YYYY-MM-DD). Defaults to 29 days before `to`.',
  })
  @IsOptional()
  @IsDateOnly()
  from?: string;

  @ApiPropertyOptional({
    example: '2026-11-29',
    description: 'Last day (inclusive, YYYY-MM-DD). Defaults to today (UTC).',
  })
  @IsOptional()
  @IsDateOnly()
  to?: string;
}
