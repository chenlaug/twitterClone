import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { LocalAuthGuard } from '@modules/auth/guard/local-auth.guard';
import { AuthService } from '@modules/auth/auth.service';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { JwtRefreshAuthGuard } from '@modules/auth/guard/jwt-refresh-auth.guard';
import { ReturnLoginDto, ReturnMeDto } from '@modules/auth/dto/output.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(
    @Request() req: { user: { id: string; firstName: string; email: string } },
  ): Promise<ReturnLoginDto> {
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
  ): ReturnMeDto {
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
