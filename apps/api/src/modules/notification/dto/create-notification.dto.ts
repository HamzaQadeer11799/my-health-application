import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject, IsString } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'user_123' })
  @IsString()
  userId: string;

  @ApiProperty({ example: 'push', enum: ['push', 'inapp', 'sms', 'email'] })
  @IsString()
  channel: string;

  @ApiProperty({ example: { title: 'High HR Alert', message: 'Heart rate > 130bpm' } })
  @IsObject()
  content: Record<string, any>;

  @ApiProperty({ example: 'device_abc', required: false })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiProperty({ example: 'anomaly_event_123', required: false })
  @IsOptional()
  @IsString()
  anomalyEventId?: string;
}
