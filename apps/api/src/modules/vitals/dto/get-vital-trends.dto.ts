import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class GetVitalTrendsDto {
  @ApiProperty({
    description: 'Period of data',
    enum: ['weekly', 'monthly', 'yearly'],
    example: 'weekly',
  })
  @IsEnum(['weekly', 'monthly', 'yearly'])
  period: 'weekly' | 'monthly' | 'yearly';
}
