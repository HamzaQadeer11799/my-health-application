import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateOrUpdateBaselineDto {
  @ApiProperty({ example: 99 })
  @IsInt()
  @Type(() => Number)
  @Min(1)
  min: number;

  @ApiProperty({ example: 65 })
  @IsInt()
  @Type(() => Number)
  @Min(1)
  max: number;
}
