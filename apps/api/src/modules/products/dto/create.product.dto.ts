import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'MySentry' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Patient monitoring system', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
