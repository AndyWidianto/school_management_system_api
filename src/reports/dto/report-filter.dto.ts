import { Transform, Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Min } from "class-validator";

function trimToUndefined(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export class ReportFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  classId?: number | null;

  @IsOptional()
  @Transform(({ value }) => trimToUndefined(value))
  @IsString()
  academicYear?: string | null;

  @IsOptional()
  @Transform(({ value }) => trimToUndefined(value))
  @IsString()
  search?: string;
}
