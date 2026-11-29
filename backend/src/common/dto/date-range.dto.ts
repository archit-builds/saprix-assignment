import { ApiProperty } from '@nestjs/swagger';

/** The resolved date range a response was computed for. */
export class DateRangeDto {
  @ApiProperty({ example: '2026-10-31' })
  from!: string;

  @ApiProperty({ example: '2026-11-29' })
  to!: string;
}
