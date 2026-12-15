import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

// null explicitly clears a field; undefined (field omitted) leaves it
// untouched — same convention as UpdateProjectDto.
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  roleTitle?: string | null;

  @IsOptional()
  @IsString()
  phone?: string | null;

  @IsOptional()
  @IsString()
  github?: string | null;

  @IsOptional()
  @IsString()
  linkedin?: string | null;

  @IsOptional()
  @IsString()
  malt?: string | null;

  @IsOptional()
  @IsString()
  website?: string | null;

  // A client's company, shown on their card to the developer.
  @IsOptional()
  @IsString()
  company?: string | null;

  // A client's sign-in address. Never null: an account needs one. A
  // developer's address comes from GitHub and is refused here.
  @IsOptional()
  @IsEmail()
  @MaxLength(320)
  email?: string;
}
