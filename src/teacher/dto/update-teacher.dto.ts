import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateGuruDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nip?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  phone?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  address?: string;
}
