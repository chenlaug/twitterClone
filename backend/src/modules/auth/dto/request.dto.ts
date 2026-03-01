import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';

export class InputValidateUserDto {
  @IsEmail()
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(100, { message: 'Password must be at most 100 characters long' })
  password!: string;
}
