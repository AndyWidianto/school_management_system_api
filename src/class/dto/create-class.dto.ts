
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from "class-validator";
import { Type } from "class-transformer";

export class CreateClassDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  gradeLevel!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  academicYear!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  teacherId!: number;
}