// apps/api/src/modules/baseline-computation/dto/compute-baseline.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber } from 'class-validator';

export class ComputeBaselineDto {
  @ApiProperty({ description: 'User ID to compute baseline for' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Number of past days to include', default: 14 })
  @IsOptional()
  @IsNumber()
  days?: number = 14;

  @ApiProperty({ description: 'Optional snapshot type label', default: 'daily' })
  @IsOptional()
  @IsString()
  snapshotType?: string = 'daily';
}
