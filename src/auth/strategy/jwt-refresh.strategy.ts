import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { type Request } from 'express';
import { Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Role } from '../dto/role.enum.js';

export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export interface RefreshJwtPayload {
  sub: number;
  type: 'refresh';
}

export interface RefreshAuthenticatedUser {
  id: number;
  email: string;
  role: Role;
  refreshToken: string;
}

function extractRefreshTokenFromCookie(req: Request): string | null {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  if (cookies?.[REFRESH_TOKEN_COOKIE]) {
    return cookies[REFRESH_TOKEN_COOKIE];
  }

  // Fallback jika tidak memakai cookie-parser
  const rawCookie = req.headers.cookie;
  if (!rawCookie) return null;

  const match = rawCookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REFRESH_TOKEN_COOKIE}=`));

  return match ? decodeURIComponent(match.slice(REFRESH_TOKEN_COOKIE.length + 1)) : null;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private readonly prisma: PrismaService,
    configService: ConfigService,
  ) {
    const secret = configService.getOrThrow<string>('JWT_REFRESH_SECRET');

    super({
      jwtFromRequest: extractRefreshTokenFromCookie,
      ignoreExpiration: false,
      secretOrKey: secret,
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: RefreshJwtPayload,
  ): Promise<RefreshAuthenticatedUser> {
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token type');
    }

    const refreshToken = extractRefreshTokenFromCookie(req);
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token cookie is missing');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      ...user,
      refreshToken,
    };
  }
}