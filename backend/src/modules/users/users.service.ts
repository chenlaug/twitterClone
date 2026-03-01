import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { DbService } from '@db/db.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import bcrypt from 'bcryptjs';
import { User } from '@prisma/client';

const SALT_ROUNDS = 10;
@Injectable()
export class UsersService {
  constructor(private db: DbService) {}

  // Create a new user with hashed password
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const password = await bcrypt.hash(createUserDto.password, SALT_ROUNDS);
      return await this.db.user.create({
        data: { ...createUserDto, password },
      });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already in use');
      }
      throw error;
    }
  }

  // Retrieve all users
  async findAll(): Promise<User[]> {
    return await this.db.user.findMany();
  }

  // Retrieve a single user by ID
  async findOne(id: string): Promise<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    hashedRefreshToken: string | null;
  } | null> {
    return await this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        hashedRefreshToken: true,
      },
    });
  }

  // update user information
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    return await this.db.user.update({ where: { id }, data: updateUserDto });
  }

  // This method is not used in the current implementation but can be useful for admin functionalities
  async remove(id: string): Promise<{ message: string }> {
    await this.db.user.delete({ where: { id } });
    return { message: 'User removed successfully' };
  }

  // Find a user by email, used for authentication
  async findByEmail(email: string): Promise<{
    id: string;
    email: string;
    firstName: string;
    password: string;
    hashedRefreshToken: string | null;
  } | null> {
    return await this.db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        password: true,
        hashedRefreshToken: true,
      },
    });
  }

  // Add a hashed refresh token to the database for a user
  async addRefreshToken(
    refreshToken: string,
    id: string,
  ): Promise<{ message: string }> {
    const hashedToken = await bcrypt.hash(refreshToken, SALT_ROUNDS);
    await this.db.user.update({
      where: { id },
      data: { hashedRefreshToken: hashedToken },
    });
    return { message: 'Refresh token added successfully' };
  }

  //remove the refresh token from the database when the user logs out
  async removeRefreshToken(id: string): Promise<{ message: string }> {
    const result = await this.db.user.updateMany({
      where: { id, hashedRefreshToken: { not: null } },
      data: { hashedRefreshToken: null },
    });

    if (result.count === 0) {
      throw new ConflictException(
        'User not found or no refresh token to remove',
      );
    }

    return { message: 'Refresh token removed successfully' };
  }
}
