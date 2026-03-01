import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // Validate user credentials and return user info if valid
  async validateUser(
    email: string,
    password: string,
  ): Promise<{ id: string; firstName: string; email: string } | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      throw new UnauthorizedException('Invalid credentials');

    return { id: user.id, firstName: user.firstName, email: user.email };
  }

  // Generate access and refresh tokens for the authenticated user
  async login(
    id: string,
    firstName: string,
    email: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: { id: string; firstName: string; email: string };
  }> {
    const payload = { sub: id, firstName, email, type: 'access' };
    const refreshPayload = { sub: id, type: 'refresh' };
    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    });

    await this.usersService.addRefreshToken(refreshToken, id);
    return { accessToken, refreshToken, user: { id, firstName, email } };
  }

  // Validate the refresh token and generate new tokens if valid
  async refreshtoken(
    id: string,
    refreshToken: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: { id: string; firstName: string; email: string };
  }> {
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
    const tokens = await this.genreationToken(user);
    return {
      ...tokens,
      user: { id: user.id, firstName: user.firstName, email: user.email },
    };
  }

  // revoke the refresh token by removing it from the database
  async logout(id: string): Promise<{ message: string }> {
    return await this.usersService.removeRefreshToken(id);
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    avatarUrl?: string,
  ): Promise<{ message: string }> {
    await this.usersService.create({
      email,
      password,
      firstName,
      lastName,
      avatarUrl,
    });
    return { message: 'User registered successfully' };
  }

  // Helper method to generate new access and refresh tokens for a user
  async genreationToken(user: {
    id: string;
    firstName: string;
    email: string;
  }): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const refreshId = randomBytes(16).toString('hex');

    const newPayload = {
      sub: user.id,
      firstName: user.firstName,
      email: user.email,
      type: 'access',
    };
    const newRefreshPayload = { sub: user.id, refreshId, type: 'refresh' };
    const newAccessToken = await this.jwtService.signAsync(newPayload);

    const newRefreshToken = await this.jwtService.signAsync(newRefreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    });
    await this.usersService.addRefreshToken(newRefreshToken, user.id);
    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }
}
