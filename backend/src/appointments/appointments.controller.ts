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
import { AppointmentsService } from './appointments.service';
import { AppointmentsQueryDto } from './dto/appointments-query.dto';
import { AppointmentsResponseDto } from './dto/appointments-response.dto';

@ApiTags('Appointments')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiBadRequestResponse({
  description: 'Invalid dates, page, limit, status or unknown query parameters',
})
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Latest appointments, paginated, with an optional status filter',
  })
  @ApiOkResponse({ type: AppointmentsResponseDto })
  findLatest(
    @CurrentUser() user: AuthUser,
    @Query() query: AppointmentsQueryDto,
  ): Promise<AppointmentsResponseDto> {
    return this.appointmentsService.findLatest(user.hospitalId, query);
  }
}
