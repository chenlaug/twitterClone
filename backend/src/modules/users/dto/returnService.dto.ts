export class FindOneUserReturnDto {
  id!: string;
  email!: string;
  firstName!: string;
  lastName!: string;
  hashedRefreshToken!: string | null;
}

export class FindByEmailUserReturnDto {
  id!: string;
  email!: string;
  firstName!: string;
  password!: string;
  hashedRefreshToken!: string | null;
}

export class UsersReturnDto {
  id!: string;
  email!: string;
  firstName!: string;
}
