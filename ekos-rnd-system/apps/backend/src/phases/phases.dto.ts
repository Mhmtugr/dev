import { IsString, IsOptional, IsDateString, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { PhaseStatus } from '@ekos-rnd-system/shared';

export class CreatePhaseDto {
  @IsString()
  phaseName: string;

  @IsString()
  responsibleId: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdatePhaseDto {
  @IsOptional()
  @IsString()
  phaseName?: string;

  @IsOptional()
  @IsString()
  responsibleId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  completionPct?: number;

  @IsOptional()
  @IsEnum(PhaseStatus)
  status?: PhaseStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
