import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class FeelingDto {
  @ApiProperty()
  @IsBoolean()
  isWell: boolean;
}
