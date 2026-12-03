import { IsNotEmpty, IsString, Matches, ValidateIf } from "class-validator";

export class UpdateGenreDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: "slug must be lowercase letters, numbers and dashes only",
  })
  slug?: string;
}
