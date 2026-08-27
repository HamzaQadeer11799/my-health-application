import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject, IsNotEmpty, IsDateString } from 'class-validator';

export class IngestDailyRawDto {
  @ApiProperty({
    example: 'product_123',
    description: 'PRoduct ID associated with this data batch',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiPropertyOptional({
    example: '2025-10-23',
    description: 'Unique day identifier (YYYY-MM-DD)',
  })
  @IsString()
  @IsOptional()
  dayId?: string;

  @ApiPropertyOptional({
    example: 'fitbit',
    description: 'Source of the batch (device, integration, etc.)',
  })
  @IsString()
  @IsOptional()
  source?: string;

  @ApiPropertyOptional({
    example: 'checksum123',
    description: 'Optional checksum for idempotency verification',
  })
  @IsString()
  @IsOptional()
  checksum?: string;

  @ApiPropertyOptional({
    example: 'Asia/Karachi',
    description: 'Timezone of the data source',
  })
  @IsString()
  @IsOptional()
  source_timezone?: string;

  @ApiPropertyOptional({
    example: '2025-10-23T08:00:00Z',
    description: 'ISO date of generation from the device',
  })
  @IsDateString()
  @IsOptional()
  generatedAtISO?: string;

  @ApiProperty({
    description: 'Raw JSON data payload containing heartRate, steps, sleep, etc.',
    example: {
      heartRate: [{ value: 80, ts: '2025-10-23T08:00:00Z' }],
      steps: [{ value: 1000, ts: '2025-10-23T09:00:00Z' }],
      sleep: [{ startTS: '2025-10-23T00:00:00Z', endTS: '2025-10-23T06:00:00Z', stage: 'deep' }],
    },
  })
  @IsObject()
  @IsNotEmpty()
  raw: Record<string, any>;
}
