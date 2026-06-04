import { Controller, Post, Body, BadRequestException, Headers, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import { Request, Response } from 'express';
import { AuthService, LoginRequest, RegisterRequest } from './auth.service';
import { RegisterDto, LoginDto } from './auth.dto';
import { AuthTokens } from '@ekos-rnd-system/shared';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Headers('x-tenant-id') headerTenantId?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<AuthTokens> {
    const tenantId = registerDto.tenantId || headerTenantId || 'ekos-default';

    const registerRequest: RegisterRequest = {
      email: registerDto.email,
      password: registerDto.password,
      fullName: registerDto.fullName,
      tenantId,
    };

    const tokens = await this.authService.register(registerRequest);
    this.setAuthCookies(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
    };
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Headers('x-tenant-id') tenantId?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<AuthTokens> {
    const resolvedTenantId = tenantId || 'ekos-default';

    const loginRequest: LoginRequest = {
      email: loginDto.email,
      password: loginDto.password,
    };

    const tokens = await this.authService.login(loginRequest, resolvedTenantId);
    this.setAuthCookies(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
    };
  }

  @Post('refresh')
  async refreshToken(
    @Body('refreshToken') refreshTokenBody: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<AuthTokens> {
    const refreshToken = refreshTokenBody || req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required');
    }

    const tokens = await this.authService.refreshAccessToken(refreshToken);
    this.setAuthCookies(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
    };
  }

  @Post('logout')
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res?: Response,
  ) {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await this.authService.revokeRefreshToken(refreshToken);
    }

    res?.clearCookie('refreshToken', this.getCookieOptions());
    res?.clearCookie('csrfToken', this.getCsrfCookieOptions());

    return { message: 'Logout successful' };
  }

  private setAuthCookies(res: Response | undefined, refreshToken: string) {
    if (!res) {
      return;
    }

    const csrfToken = randomBytes(24).toString('hex');

    res.cookie('refreshToken', refreshToken, this.getCookieOptions());
    res.cookie('csrfToken', csrfToken, this.getCsrfCookieOptions());
  }

  private getCookieOptions() {
    const expiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');
    const maxAge = this.parseExpirationMs(expiration);
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'none' as const,
      path: '/',
      maxAge,
    };
  }

  private getCsrfCookieOptions() {
    const expiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');
    const maxAge = this.parseExpirationMs(expiration);
    return {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'none' as const,
      path: '/',
      maxAge,
    };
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
}
