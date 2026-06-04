import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { TestResult } from '@ekos-rnd-system/shared';

export class CreateTestDto {
  @IsString()
  testName: string;

  @IsOptional()
  @IsString()
  laboratory?: string;

  @IsDateString()
  testDate: string;

  @IsOptional()
  @IsEnum(TestResult)
  result?: TestResult;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateTestDto {
  @IsOptional()
  @IsString()
  testName?: string;

  @IsOptional()
  @IsString()
  laboratory?: string;

  @IsOptional()
  @IsDateString()
  testDate?: string;

  @IsOptional()
  @IsEnum(TestResult)
  result?: TestResult;

  @IsOptional()
  @IsString()
  notes?: string;
}
