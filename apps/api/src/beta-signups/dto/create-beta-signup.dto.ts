import { IsEmail, IsIn, IsOptional, MaxLength } from 'class-validator';

export class CreateBetaSignupDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  // The landing's language. Absent from an older client means French, the
  // landing's default.
  @IsOptional()
  @IsIn(['fr', 'en'])
  locale?: 'fr' | 'en';
}
