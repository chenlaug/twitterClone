import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: jest.Mocked<UsersService>;

  const mockUser = {
    id: 'user-id-1',
    email: 'test@example.com',
    password: 'hashed-password',
    firstName: 'John',
    lastName: 'Doe',
    avatarUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a user', async () => {
      const createDto = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
      };
      usersService.create.mockResolvedValue(mockUser as any);

      const result = await controller.create(createDto);

      expect(usersService.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      usersService.findAll.mockResolvedValue([mockUser] as any);

      const result = await controller.findAll();

      expect(result).toEqual([mockUser]);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      usersService.findOne.mockResolvedValue(mockUser as any);

      const result = await controller.findOne('user-id-1');

      expect(usersService.findOne).toHaveBeenCalledWith('user-id-1');
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update and return the user', async () => {
      const updateDto = { firstName: 'Jane' };
      usersService.update.mockResolvedValue({
        ...mockUser,
        firstName: 'Jane',
      } as any);

      const result = await controller.update('user-id-1', updateDto);

      expect(usersService.update).toHaveBeenCalledWith('user-id-1', updateDto);
      expect(result.firstName).toBe('Jane');
    });
  });

  describe('remove', () => {
    it('should delete the user and return success message', async () => {
      usersService.remove.mockResolvedValue({
        message: 'User removed successfully',
      } as any);

      const result = await controller.remove('user-id-1');

      expect(usersService.remove).toHaveBeenCalledWith('user-id-1');
      expect(result).toEqual({ message: 'User removed successfully' });
    });
  });
});
