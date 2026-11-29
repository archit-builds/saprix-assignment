import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

class HospitalSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'CityCare General Hospital' })
  name!: string;
}

class LoggedInUserDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'CityCare General Hospital Admin' })
  name!: string;

  @ApiProperty({ example: 'admin@citycare.test' })
  email!: string;

  @ApiProperty({ enum: Role })
  role!: Role;

  @ApiProperty({ type: HospitalSummaryDto })
  hospital!: HospitalSummaryDto;
}

export class LoginResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ example: '1d' })
  expiresIn!: string;

  @ApiProperty({ type: LoggedInUserDto })
  user!: LoggedInUserDto;
}
