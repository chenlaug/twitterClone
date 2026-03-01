import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { LocalAuthGuard } from './guard/local-auth.guard';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { JwtRefreshAuthGuard } from './guard/jwt-refresh-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(
    @Request() req: { user: { id: string; firstName: string; email: string } },
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: { id: string; firstName: string; email: string };
  }> {
    return this.authService.login(
      req.user.id,
      req.user.firstName,
      req.user.email,
    );
  }

  @Post('register')
  register(
    @Body()
    body: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      avatarUrl?: string;
    },
  ): Promise<{ message: string }> {
    return this.authService.register(
      body.email,
      body.password,
      body.firstName,
      body.lastName,
      body.avatarUrl,
    );
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('me')
  me(
    @Request() req: { user: { id: string; firstName: string; email: string } },
  ): { id: string; firstName: string; email: string } {
    return req.user;
  }

  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshAuthGuard)
  @Post('refresh')
  refresh(@Request() req: { user: { id: string; refreshToken: string } }) {
    return this.authService.refreshtoken(req.user.id, req.user.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(@Request() req: { user: { id: string } }) {
    return this.authService.logout(req.user.id);
  }
}
