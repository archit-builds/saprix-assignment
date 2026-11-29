import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hashSync } from 'bcryptjs';
import { EnvironmentVariables } from '../config/env.validation';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { JwtPayload } from './interfaces/auth-user.interface';

/**
 * Compared against when the email is unknown, so a login attempt takes the same
 * time whether or not the account exists (prevents user enumeration by timing).
 */
const DUMMY_PASSWORD_HASH = hashSync('timing-safe-dummy-password', 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async login({ email, password }: LoginDto): Promise<LoginResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { hospital: { select: { id: true, name: true } } },
    });

    const passwordMatches = await compare(
      password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      sub: user.id,
      hospitalId: user.hospitalId,
      role: user.role,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      expiresIn: this.config.get('JWT_EXPIRES_IN', { infer: true }),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospital: user.hospital,
      },
    };
  }
}
