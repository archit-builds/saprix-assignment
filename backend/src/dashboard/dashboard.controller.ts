import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import { DashboardService } from './dashboard.service';
import { GenderSplitResponseDto } from './dto/gender-split-response.dto';
import { PatientStatsResponseDto } from './dto/patient-stats-response.dto';
import { SummaryResponseDto } from './dto/summary-response.dto';
import {
  TopDepartmentsQueryDto,
  TopDepartmentsResponseDto,
} from './dto/top-departments.dto';

@ApiTags('Dashboard')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiBadRequestResponse({
  description: 'Invalid dates, from after to, or unknown query parameters',
})
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({
    summary:
      'KPI totals with % change vs the previous period of the same length',
  })
  @ApiOkResponse({ type: SummaryResponseDto })
  getSummary(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ): Promise<SummaryResponseDto> {
    return this.dashboardService.getSummary(user.hospitalId, query);
  }

  @Get('patient-stats')
  @ApiOperation({ summary: 'Day-wise new vs old patients' })
  @ApiOkResponse({ type: PatientStatsResponseDto })
  getPatientStats(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ): Promise<PatientStatsResponseDto> {
    return this.dashboardService.getPatientStats(user.hospitalId, query);
  }

  @Get('gender-split')
  @ApiOperation({
    summary: 'Male / female share of patients seen in the range',
  })
  @ApiOkResponse({ type: GenderSplitResponseDto })
  getGenderSplit(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ): Promise<GenderSplitResponseDto> {
    return this.dashboardService.getGenderSplit(user.hospitalId, query);
  }

  @Get('top-departments')
  @ApiOperation({ summary: 'Appointment count and revenue per department' })
  @ApiOkResponse({ type: TopDepartmentsResponseDto })
  getTopDepartments(
    @CurrentUser() user: AuthUser,
    @Query() query: TopDepartmentsQueryDto,
  ): Promise<TopDepartmentsResponseDto> {
    return this.dashboardService.getTopDepartments(user.hospitalId, query);
  }
}
