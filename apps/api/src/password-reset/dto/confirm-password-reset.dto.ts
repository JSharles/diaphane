import { IsString, MaxLength, MinLength } from 'class-validator';

export class ConfirmPasswordResetDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  token!: string;

  // Same rule as choosing a password when accepting an invitation.
  @IsString()
  @MinLength(8)
  @MaxLength(200)
  password!: string;
}
