import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
  @IsNotEmpty()
  identifier!: string;

  @MinLength(6)
  password!: string;
}
