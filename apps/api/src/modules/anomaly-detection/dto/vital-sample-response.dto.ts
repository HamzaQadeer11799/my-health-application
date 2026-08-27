// src/modules/anomaly-detection/dto/vital-sample-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class VitalSampleResponseDto {
  @ApiProperty({ example: 1, description: 'Sample record ID' })
  id: number;

  @ApiProperty({ example: 'user_123', description: 'User who owns this sample' })
  userId: string;

  @ApiProperty({ example: 'heartRate', description: 'Parameter type' })
  parameter: string;

  @ApiProperty({ example: 95, description: 'Measured value of the vital sign' })
  value: number;

  @ApiProperty({ example: 'bpm', description: 'Measurement unit' })
  unit?: string;

  @ApiProperty({
    example: '2025-10-23T11:00:00.000Z',
    description: 'Timestamp when the sample was recorded',
  })
  recordedAt: Date;
}
