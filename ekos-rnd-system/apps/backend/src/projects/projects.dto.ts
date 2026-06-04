import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ProjectPriority } from '@ekos-rnd-system/shared';

export class CreateProjectDto {
  @IsString()
  projectNo: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  requester?: string;

  @IsString()
  pmId: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  deadline: string;

  @IsOptional()
  @IsEnum(ProjectPriority)
  priority?: ProjectPriority;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  requester?: string;

  @IsOptional()
  @IsString()
  pmId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;

  @IsOptional()
  @IsEnum(ProjectPriority)
  priority?: ProjectPriority;
}
