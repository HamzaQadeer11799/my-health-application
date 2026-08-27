import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class GenerateInsightDto {
  @ApiPropertyOptional({ description: 'user id' })
  @IsString()
  userId: string;

  @ApiPropertyOptional({ description: 'window days (7/14/30)', default: 30 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  windowDays?: number;
}
