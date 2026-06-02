import { ArrayNotEmpty, IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class CreateStudentDto {
  @IsNotEmpty()
  name!: string;

  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @Matches(/^[0-9+\-()\s]{7,20}$/)
  mobileNumber!: string;

  @IsOptional()
  @IsString()
  module?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  modules?: string[];

  @MinLength(6)
  password!: string;
}
