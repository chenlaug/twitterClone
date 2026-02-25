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
    it('should call authService.login with user id and lastName and return the token', async () => {
      authService.login.mockResolvedValue({ accessToken: 'mocked-token' });

      const req = { user: { id: 'user-id-1', lastName: 'Doe' } };
      const result = await controller.login(req);

      expect(authService.login).toHaveBeenCalledWith('user-id-1', 'Doe');
      expect(result).toEqual({ accessToken: 'mocked-token' });
    });
  });

  describe('me', () => {
    it('should return the user from the request', () => {
      const req = { user: { id: 'user-id-1', lastName: 'Doe' } };
      const result = controller.me(req);

      expect(result).toEqual({ id: 'user-id-1', lastName: 'Doe' });
    });
  });
});
