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
        updateMany: jest.fn(),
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
    it('should return a user by id with selected fields', async () => {
      const selectedUser = {
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        hashedRefreshToken: mockUser.hashedRefreshToken,
      };
      db.user.findUnique.mockResolvedValue(selectedUser);

      const result = await service.findOne(mockUser.id);

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { id: result?.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          hashedRefreshToken: true,
        },
      });
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        hashedRefreshToken: mockUser.hashedRefreshToken,
      });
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

      const result = await service.update(mockUser.id, updateDto);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: updateDto,
      });
      expect(result).toEqual({ message: 'User updated successfully' });
    });
  });

  describe('remove', () => {
    it('should delete the user and return success message', async () => {
      db.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove(mockUser.id);

      expect(db.user.delete).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
      expect(result).toEqual({ message: 'User removed successfully' });
    });
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      const selectedUser = {
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        password: mockUser.password,
        hashedRefreshToken: mockUser.hashedRefreshToken,
      };
      db.user.findUnique.mockResolvedValue(selectedUser);

      const result = await service.findByEmail(mockUser.email);

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { email: result?.email },
        select: {
          id: true,
          email: true,
          firstName: true,
          password: true,
          hashedRefreshToken: true,
        },
      });
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        password: mockUser.password,
        hashedRefreshToken: mockUser.hashedRefreshToken,
      });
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

      const result = await service.addRefreshToken('raw-token', mockUser.id);

      expect(bcrypt.hash).toHaveBeenCalledWith('raw-token', 10);
      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: { hashedRefreshToken: 'hashed-token' },
      });
      expect(result).toEqual({ message: 'Refresh token added successfully' });
    });
  });

  describe('removeRefreshToken', () => {
    it('should set hashedRefreshToken to null and return success message', async () => {
      db.user.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.removeRefreshToken(mockUser.id);

      expect(db.user.updateMany).toHaveBeenCalledWith({
        where: { id: mockUser.id, hashedRefreshToken: { not: null } },
        data: { hashedRefreshToken: null },
      });
      expect(result).toEqual({ message: 'Refresh token removed successfully' });
    });

    it('should throw ConflictException when user not found or has no refresh token', async () => {
      db.user.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.removeRefreshToken(mockUser.id)).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
