import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { Role } from './dto/role.enum.js';
import type { RefreshAuthenticatedUser } from './strategy/jwt-refresh.strategy.js';
import { AuthenticatedUser } from './strategy/jwt.strategy.js';

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
}

export interface RefreshTokenPayload {
  sub: number;
  type: 'refresh';
}

@Injectable()
export class AuthService {
  private readonly revokedRefreshTokens = new Set<string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) { }

  async login(loginDto: LoginDto): Promise<{ accessToken: string, refreshToken: string, user: AuthenticatedUser }> {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.generateAccessToken(payload);
    const refreshToken = await this.generateRefreshToken(payload.sub);

    return { accessToken, refreshToken, user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      teacherId: user.teacherId
    }};
  }

  async refreshTokens(
    user: RefreshAuthenticatedUser,
  ): Promise<{ accessToken: string }> {
    const payload = await this.verifyRefreshToken(user.refreshToken);

    if (payload.sub !== user.id) {
      throw new UnauthorizedException('Refresh token does not belong to this user');
    }

    if (this.isRefreshTokenRevoked(user.refreshToken)) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    const accessToken = await this.generateAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { accessToken };
  }

  async logout(user: RefreshAuthenticatedUser): Promise<{ message: string }> {
    await this.verifyRefreshToken(user.refreshToken);
    this.revokeRefreshToken(user.refreshToken);

    // TODO: sesuaikan dengan model/Redis untuk revocation yang persisten.
    return { message: 'Logged out successfully' };
  }

  private async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    const secret = this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');

    try {
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
        secret,
      });

      if (payload.type !== 'refresh' || typeof payload.sub !== 'number') {
        throw new UnauthorizedException('Invalid refresh token payload');
      }

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private revokeRefreshToken(token: string): void {
    this.revokedRefreshTokens.add(this.hashRefreshToken(token));
  }

  private isRefreshTokenRevoked(token: string): boolean {
    return this.revokedRefreshTokens.has(this.hashRefreshToken(token));
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseExpiresIn(value: string): JwtSignOptions['expiresIn'] {
    return (/^\d+$/.test(value)
      ? Number(value)
      : value) as JwtSignOptions['expiresIn'];
  }

  async generateAccessToken(payload: JwtPayload): Promise<string> {
    const secret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    const expiresIn = this.parseExpiresIn(
      this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m',
    );

    return this.jwtService.signAsync(payload, {
      secret,
      expiresIn,
    });
  }

  async generateRefreshToken(userId: number): Promise<string> {
    const secret = this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
    const expiresIn = this.parseExpiresIn(
      this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d',
    );

    const payload: RefreshTokenPayload = {
      sub: userId,
      type: 'refresh',
    };

    return this.jwtService.signAsync(payload, {
      secret,
      expiresIn,
    });
  }
}
