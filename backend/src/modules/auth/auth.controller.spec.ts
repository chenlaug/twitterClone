import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn(),
            register: jest.fn(),
            refreshtoken: jest.fn(),
            logout: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should call authService.login with id, firstName and email and return tokens', async () => {
      authService.login.mockResolvedValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });

      const req = {
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      };
      const result = await controller.login(req);

      expect(authService.login).toHaveBeenCalledWith(
        'user-id-1',
        'John',
        'test@example.com',
      );
      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });
    });
  });

  describe('me', () => {
    it('should return the user from the request', () => {
      const req = {
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      };
      const result = controller.me(req);

      expect(result).toEqual({
        id: 'user-id-1',
        firstName: 'John',
        email: 'test@example.com',
      });
    });
  });

  describe('register', () => {
    it('should call authService.register and return success message', async () => {
      (authService.register as jest.Mock).mockResolvedValue({
        message: 'User registered successfully',
      });

      const body = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };
      const result = await controller.register(body);

      expect(authService.register).toHaveBeenCalledWith(
        'test@example.com',
        'password123',
        'John',
        'Doe',
        undefined,
      );
      expect(result).toEqual({ message: 'User registered successfully' });
    });

    it('should pass avatarUrl when provided', async () => {
      (authService.register as jest.Mock).mockResolvedValue({
        message: 'User registered successfully',
      });

      const body = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        avatarUrl: 'https://example.com/avatar.png',
      };
      await controller.register(body);

      expect(authService.register).toHaveBeenCalledWith(
        'test@example.com',
        'password123',
        'John',
        'Doe',
        'https://example.com/avatar.png',
      );
    });
  });

  describe('refresh', () => {
    it('should call authService.refreshtoken and return new tokens', async () => {
      authService.refreshtoken.mockResolvedValue({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });

      const req = {
        user: { id: 'user-id-1', refreshToken: 'old-refresh-token' },
      };
      const result = await controller.refresh(req);

      expect(authService.refreshtoken).toHaveBeenCalledWith(
        'user-id-1',
        'old-refresh-token',
      );
      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        user: { id: 'user-id-1', firstName: 'John', email: 'test@example.com' },
      });
    });
  });

  describe('logout', () => {
    it('should call authService.logout and return success message', async () => {
      (authService.logout as jest.Mock).mockResolvedValue({
        message: 'Refresh token removed successfully',
      });

      const req = { user: { id: 'user-id-1' } };
      const result = await controller.logout(req);

      expect(authService.logout).toHaveBeenCalledWith('user-id-1');
      expect(result).toEqual({ message: 'Refresh token removed successfully' });
    });
  });
});
