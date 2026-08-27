// src/modules/anomaly-detection/dto/anomaly-event-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { AnomalyRisk } from '@common/database/entities/anomaly-event.entity';

export class AnomalyEventResponseDto {
  @ApiProperty({ example: 'uuid', description: 'Unique anomaly event ID' })
  id: string;

  @ApiProperty({ example: 'user_123', description: 'User ID for whom anomaly was detected' })
  userId: string;

  @ApiProperty({
    example: { heartRate: 120 },
    description: 'Parameter values that triggered the anomaly',
  })
  parameters: Record<string, any>;

  @ApiProperty({
    enum: AnomalyRisk,
    example: AnomalyRisk.RISKY,
    description: 'Level of risk determined by detection logic',
  })
  riskLevel: AnomalyRisk;

  @ApiProperty({
    example: 'threshold_check',
    description: 'Source that triggered the anomaly',
  })
  triggeredBy: string;

  @ApiProperty({
    example: '2025-10-23T12:10:00.000Z',
    description: 'Timestamp when anomaly was detected',
  })
  detectedAt: Date;
}
