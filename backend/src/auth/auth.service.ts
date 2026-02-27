import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return null;

    const { id, lastName } = user;
    return { id, lastName };
  }

  async login(id: string, lastName: string) {
    const payload = { sub: id, lastName, type: 'access' };
    const refreshPayload = { sub: id, type: 'refresh' };
    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    });

    await this.usersService.addRefreshToken(refreshToken, id);
    return { accessToken, refreshToken, user: { id, lastName } };
  }

  async refreshtoken(id: string, refreshToken: string) {
    const user = await this.usersService.findOne(id);
    if (!user || !user.hashedRefreshToken) {
      throw new UnauthorizedException('User not found');
    }
    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      user.hashedRefreshToken,
    );
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const newPayload = { sub: id, lastName: user.lastName, type: 'access' };
    const newAccessToken = await this.jwtService.signAsync(newPayload);

    const newRefreshPayload = { sub: id, type: 'refresh' };
    const newRefreshToken = await this.jwtService.signAsync(newRefreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    });
    await this.usersService.addRefreshToken(newRefreshToken, id);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: { id, lastName: user.lastName },
    };
  }

  async logout(id: string) {
    await this.usersService.removeRefreshToken(id);
    return { message: 'Logged out successfully' };
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    avatarUrl?: string,
  ) {
    await this.usersService.create({
      email,
      password,
      firstName,
      lastName,
      avatarUrl,
    });
    return { message: 'User registered successfully' };
  }
}
