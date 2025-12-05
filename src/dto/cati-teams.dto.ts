import { IsOptional, IsString, IsNumber, Min, Max, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CatiTeamListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(500)
  limit?: number = 50;

  @IsOptional()
  @IsString()
  search?: string;
}

export class CreateCatiTeamDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  username!: string;

  @IsNotEmpty()
  @IsString()
  password!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  role_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  group?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  is_active?: number;
}

export class UpdateCatiTeamDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  role_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  group?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  is_active?: number;
}
