// src/modules/anomaly-detection/dto/detect-anomaly.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class DetectAnomalyDto {
  @ApiProperty({
    example: 'user_123',
    description: 'User ID for which anomalies will be checked',
  })
  @IsString()
  userId: string;
}
