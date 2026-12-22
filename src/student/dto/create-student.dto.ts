import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsInt,
  Min,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Gender } from '../../generated/prisma/enums.js';

export class CreateStudentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nis: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsEnum(Gender, { message: 'gender harus berupa L atau P' })
  @IsNotEmpty()
  @MaxLength(20)
  gender: Gender;

  @IsDateString()
  birthDate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  classId?: number | null;
}
