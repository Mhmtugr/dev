import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthTokens, JwtPayload } from '@ekos-rnd-system/shared';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  tenantId: string;
}

interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(req: RegisterRequest): Promise<AuthTokenResponse> {
    if (!req.email || !req.password || !req.fullName) {
      throw new BadRequestException('Email, password, and fullName are required');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email_tenantId: {
          email: req.email,
          tenantId: req.tenantId,
        },
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists in this tenant');
    }

    const bcryptRounds = Number(this.configService.get<number>('BCRYPT_ROUNDS', 10));
    const hashedPassword = await bcrypt.hash(req.password, bcryptRounds);

    const user = await this.prisma.user.create({
      data: {
        email: req.email,
        password: hashedPassword,
        fullName: req.fullName,
        role: 'VIEWER',
        tenantId: req.tenantId,
        failedLoginAttempts: 0,
      },
    });

    const tokens = await this.generateTokens(user.id, user.email, user.fullName, user.role, user.tenantId);
    await this.createRefreshSession(user.id, user.tenantId, tokens.refreshToken);

    return tokens;
  }

  async login(req: LoginRequest, tenantId: string): Promise<AuthTokenResponse> {
    if (!req.email || !req.password) {
      throw new BadRequestException('Email and password are required');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        email_tenantId: {
          email: req.email,
          tenantId,
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is deactivated');
    }

    const now = new Date();
    if (user.lockoutUntil && user.lockoutUntil > now) {
      throw new UnauthorizedException(
        `Account locked until ${user.lockoutUntil.toISOString()}`,
      );
    }

    const isPasswordValid = await bcrypt.compare(req.password, user.password);
    const maxAttempts = Number(this.configService.get<string>('MAX_LOGIN_ATTEMPTS', '5')) || 5;
    const lockoutDuration = Number(this.configService.get<string>('LOGIN_LOCKOUT_DURATION', '15')) || 15;

    if (!isPasswordValid) {
      const failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      const updateData: any = { failedLoginAttempts };

      if (failedLoginAttempts >= maxAttempts) {
        updateData.lockoutUntil = new Date(Date.now() + lockoutDuration * 60 * 1000);
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      if (failedLoginAttempts >= maxAttempts) {
        throw new UnauthorizedException(
          `Too many failed login attempts. Account locked for ${lockoutDuration} minutes.`,
        );
      }

      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.failedLoginAttempts > 0 || user.lockoutUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockoutUntil: null },
      });
    }

    const tokens = await this.generateTokens(user.id, user.email, user.fullName, user.role, user.tenantId);
    await this.createRefreshSession(user.id, user.tenantId, tokens.refreshToken);

    return tokens;
  }

  async refreshAccessToken(refreshToken: string): Promise<AuthTokenResponse> {
    try {
      const jwtRefreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
      if (!jwtRefreshSecret) {
        throw new UnauthorizedException('JWT_REFRESH_SECRET not configured');
      }

      const payload = this.jwtService.verify(refreshToken, {
        secret: jwtRefreshSecret,
      }) as JwtPayload;

      const session = await this.prisma.userSession.findUnique({
        where: { token: refreshToken },
      });

      if (!session || session.expiresAt <= new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      await this.prisma.userSession.deleteMany({ where: { token: refreshToken } });

      const tokens = await this.generateTokens(user.id, user.email, user.fullName, user.role, user.tenantId);
      await this.createRefreshSession(user.id, user.tenantId, tokens.refreshToken);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    await this.prisma.userSession.deleteMany({
      where: { token: refreshToken },
    });
  }

  async validateJwt(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }

  private async createRefreshSession(
    userId: string,
    tenantId: string,
    refreshToken: string,
  ): Promise<void> {
    const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');
    const expiresAt = new Date(Date.now() + this.parseExpirationMs(refreshExpiration));

    await this.prisma.userSession.create({
      data: {
        token: refreshToken,
        userId,
        tenantId,
        expiresAt,
      },
    });
  }

  private parseExpirationMs(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) {
      return Number(expiration) * 1000;
    }

    const value = Number(match[1]);
    switch (match[2]) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return value * 1000;
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
    fullName: string,
    role: string,
    tenantId: string,
  ): Promise<AuthTokenResponse> {
    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    const jwtRefreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');

    if (!jwtSecret || !jwtRefreshSecret) {
      throw new Error('JWT secrets not configured');
    }

    const payload: JwtPayload = {
      sub: userId,
      email,
      fullName,
      role: role as any,
      tenantId,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: jwtSecret,
      expiresIn: this.configService.get<string>('JWT_EXPIRATION', '15m'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: jwtRefreshSecret,
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60,
    };
  }
}
