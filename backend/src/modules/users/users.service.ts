import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { DbService } from 'src/db/db.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import bcrypt from 'bcryptjs';
import { User } from '@prisma/client';

const SALT_ROUNDS = 10;
@Injectable()
export class UsersService {
  constructor(private db: DbService) {}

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

  async findAll(): Promise<User[]> {
    return await this.db.user.findMany();
  }

  async findOne(id: string): Promise<User | null> {
    return await this.db.user.findUnique({ where: { id } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    return await this.db.user.update({ where: { id }, data: updateUserDto });
  }

  async remove(id: string): Promise<User> {
    return await this.db.user.delete({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.db.user.findUnique({ where: { email } });
  }

  async addRefreshToken(refreshToken: string, id: string) {
    const hashedToken = await bcrypt.hash(refreshToken, SALT_ROUNDS);
    await this.db.user.update({
      where: { id },
      data: { hashedRefreshToken: hashedToken },
    });
  }

  async removeRefreshToken(id: string) {
    await this.db.user.update({
      where: { id },
      data: { hashedRefreshToken: null },
    });
  }
}
