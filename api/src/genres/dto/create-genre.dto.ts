import { IsString, IsNotEmpty, Matches } from "class-validator";

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: "slug must be lowercase letters, numbers and dashes only",
  })
  slug: string;
}