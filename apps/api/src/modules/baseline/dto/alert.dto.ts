import { AnomalyRisk } from '@common/database/entities';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class AlertDTO {
  @ApiProperty({ enum: AnomalyRisk })
  @IsEnum(AnomalyRisk)
  @IsOptional()
  type?: AnomalyRisk;

  @ApiProperty({ example: 'title' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 'body' })
  @IsString()
  @IsOptional()
  body?: string;
}
