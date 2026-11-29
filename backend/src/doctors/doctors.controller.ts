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
import { PaginatedDateRangeQueryDto } from '../common/dto/pagination.dto';
import { DoctorsService } from './doctors.service';
import { DoctorsResponseDto } from './dto/doctors-response.dto';

@ApiTags('Doctors')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiBadRequestResponse({
  description: 'Invalid dates, page, limit or unknown query parameters',
})
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @ApiOperation({ summary: 'Doctor list with department and availability' })
  @ApiOkResponse({ type: DoctorsResponseDto })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query() query: PaginatedDateRangeQueryDto,
  ): Promise<DoctorsResponseDto> {
    return this.doctorsService.findAll(user.hospitalId, query);
  }
}
