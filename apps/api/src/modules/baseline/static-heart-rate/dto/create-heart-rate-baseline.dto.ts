import { Gender, HeartRateContext } from '@common/database/entities/enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsString, ValidateIf } from 'class-validator';

export class CreateHeartRateBaselineDto {
  @ApiProperty({ enum: HeartRateContext })
  @IsEnum(HeartRateContext)
  context: HeartRateContext;

  @ApiProperty()
  @IsString()
  ageGroup: string;

  @ApiProperty()
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty()
  @IsString()
  bmiCategory: string;

  @ApiProperty()
  @IsNumber()
  minHR: number;

  @ApiProperty()
  @IsNumber()
  maxHR: number;

  @ApiProperty({ required: false })
  @ValidateIf((o) => o.context === HeartRateContext.RESTING)
  @IsNumber()
  staticBaseline?: number;
}
