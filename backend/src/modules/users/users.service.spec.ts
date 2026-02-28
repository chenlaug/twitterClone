import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { DbService } from '@db/db.service';
import { ConflictException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import bcrypt from 'bcryptjs';

jest.mock('bcryptjs');

describe('UsersService', () => {
  let service: UsersService;
  let db: { user: Record<string, jest.Mock> };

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
    db = {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: DbService,
          useValue: db,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto = {
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      password: 'plaintext-password',
    };

    it('should hash the password and create a user', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      db.user.create.mockResolvedValue(mockUser);

      const result = await service.create(createDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('plaintext-password', 10);
      expect(db.user.create).toHaveBeenCalledWith({
        data: { ...createDto, password: 'hashed-password' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw ConflictException when email is already in use', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '5.0.0',
        },
      );
      db.user.create.mockRejectedValue(prismaError);

      await expect(service.create(createDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should rethrow unknown errors', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      db.user.create.mockRejectedValue(new Error('Unexpected DB error'));

      await expect(service.create(createDto)).rejects.toThrow(
        'Unexpected DB error',
      );
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      db.user.findMany.mockResolvedValue([mockUser]);

      const result = await service.findAll();

      expect(result).toEqual([mockUser]);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      db.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne('user-id-1');

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-id-1' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when user is not found', async () => {
      db.user.findUnique.mockResolvedValue(null);

      const result = await service.findOne('nonexistent-id');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update and return the user', async () => {
      const updateDto = { firstName: 'Jane' };
      db.user.update.mockResolvedValue({ ...mockUser, ...updateDto });

      const result = await service.update('user-id-1', updateDto);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id-1' },
        data: updateDto,
      });
      expect(result.firstName).toBe('Jane');
    });
  });

  describe('remove', () => {
    it('should delete and return the user', async () => {
      db.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove('user-id-1');

      expect(db.user.delete).toHaveBeenCalledWith({
        where: { id: 'user-id-1' },
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      db.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByEmail('test@example.com');

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when email is not found', async () => {
      db.user.findUnique.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('addRefreshToken', () => {
    it('should hash the token and store it on the user', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-token');
      db.user.update.mockResolvedValue(mockUser);

      await service.addRefreshToken('raw-token', 'user-id-1');

      expect(bcrypt.hash).toHaveBeenCalledWith('raw-token', 10);
      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id-1' },
        data: { hashedRefreshToken: 'hashed-token' },
      });
    });
  });

  describe('removeRefreshToken', () => {
    it('should set hashedRefreshToken to null', async () => {
      db.user.update.mockResolvedValue(mockUser);

      await service.removeRefreshToken('user-id-1');

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id-1' },
        data: { hashedRefreshToken: null },
      });
    });
  });
});
