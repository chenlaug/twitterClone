import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';

jest.mock('bcryptjs');

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = {
    id: 'user-id-1',
    email: 'test@example.com',
    password: 'hashed-password',
    firstName: 'John',
    lastName: 'Doe',
    avatarUrl: null,
    hashedRefreshToken: 'hashed-refresh-token',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            findOne: jest.fn(),
            addRefreshToken: jest.fn(),
            removeRefreshToken: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-secret'),
            getOrThrow: jest.fn().mockReturnValue('7d'),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return id, firstName and email when credentials are valid', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      const userInfo = { email: mockUser.email, password: mockUser.password };
      const result = await service.validateUser(userInfo);

      expect(result).toEqual({
        id: mockUser.id,
        firstName: mockUser.firstName,
        email: mockUser.email,
      });
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.validateUser({
          email: 'notfound@example.com',
          password: 'password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.validateUser({
          email: mockUser.email,
          password: 'wrong-password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    it('should return accessToken and refreshToken and store the hashed refresh token', async () => {
      jwtService.signAsync
        .mockResolvedValueOnce('access-token' as any)
        .mockResolvedValueOnce('refresh-token' as any);

      const result = await service.login(
        'user-id-1',
        'John',
        'test@example.com',
      );

      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'user-id-1',
        firstName: 'John',
        email: 'test@example.com',
        type: 'access',
      });
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: 'user-id-1', type: 'refresh' },
        { secret: 'test-secret', expiresIn: '7d' },
      );
      expect(usersService.addRefreshToken).toHaveBeenCalledWith(
        'refresh-token',
        'user-id-1',
      );
      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });
    });
  });

  describe('refreshtoken', () => {
    it('should throw UnauthorizedException when user is not found', async () => {
      usersService.findOne.mockResolvedValue(null);

      await expect(service.refreshtoken('user-id-1', 'token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user has no stored refresh token', async () => {
      usersService.findOne.mockResolvedValue({
        ...mockUser,
        hashedRefreshToken: null,
      } as any);

      await expect(service.refreshtoken('user-id-1', 'token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when refresh token is invalid', async () => {
      usersService.findOne.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.refreshtoken('user-id-1', 'wrong-token'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should return new accessToken and refreshToken when refresh token is valid', async () => {
      usersService.findOne.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      jwtService.signAsync
        .mockResolvedValueOnce('new-access-token' as any)
        .mockResolvedValueOnce('new-refresh-token' as any);

      const result = await service.refreshtoken('user-id-1', 'valid-token');

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'valid-token',
        'hashed-refresh-token',
      );
      expect(usersService.addRefreshToken).toHaveBeenCalledWith(
        'new-refresh-token',
        'user-id-1',
      );
      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });
    });
  });

  describe('logout', () => {
    it('should call removeRefreshToken and return its result', async () => {
      usersService.removeRefreshToken.mockResolvedValue({
        message: 'Refresh token removed successfully',
      });

      const result = await service.logout('user-id-1');

      expect(usersService.removeRefreshToken).toHaveBeenCalledWith('user-id-1');
      expect(result).toEqual({ message: 'Refresh token removed successfully' });
    });
  });

  describe('register', () => {
    it('should call usersService.create and return success message', async () => {
      usersService.create.mockResolvedValue(mockUser as any);

      const result = await service.register(
        'test@example.com',
        'password123',
        'John',
        'Doe',
      );

      expect(usersService.create).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        avatarUrl: undefined,
      });
      expect(result).toEqual({ message: 'User registered successfully' });
    });

    it('should pass avatarUrl when provided', async () => {
      usersService.create.mockResolvedValue(mockUser as any);

      await service.register(
        'test@example.com',
        'password123',
        'John',
        'Doe',
        'https://example.com/avatar.png',
      );

      expect(usersService.create).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        avatarUrl: 'https://example.com/avatar.png',
      });
    });
  });
});
