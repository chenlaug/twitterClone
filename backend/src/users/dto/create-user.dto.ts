export class CreateUserDto {
  email!: string;
  lastName!: string;
  firstName!: string;
  password!: string;
  avatarUrl?: string;
}
