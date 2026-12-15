import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

// null explicitly clears a field; undefined (field omitted) leaves it
// untouched — same convention as UpdateProjectDto.
export class UpdateProfileDto {
  // The name a developer gets from GitHub can be a bare login (2026-12-15):
  // both sides may write their own. A first name is never empty; a last name
  // may be (null clears it to an empty string).
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string | null;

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
