export class ReturnLoginDto {
  accessToken!: string;
  refreshToken!: string;
  user!: { id: string; firstName: string; email: string };
}

export class ReturnMeDto {
  id!: string;
  firstName!: string;
  email!: string;
}

export class ReturnRefreshTokenDto {
  accessToken!: string;
  refreshToken!: string;
  user!: { id: string; firstName: string; email: string };
}

export class ReturnGenerationTokenDto {
  accessToken!: string;
  refreshToken!: string;
}

export class ReturnValidateUserDto {
  id!: string;
  firstName!: string;
  email!: string;
}
