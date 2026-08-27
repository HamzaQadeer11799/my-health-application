import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsObject, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, HRDomainType } from '@common/database/entities/enums';

/**
 * Represents a single HR risk configuration (risky or critical)
 */
export class HRRiskLevelDto {
  @ApiProperty({
    description: 'Heart rate deviation threshold (e.g., +20 means +20%)',
    example: 20,
  })
  @IsNotEmpty()
  hr: number;

  @ApiProperty({
    description: 'Duration in minutes required to trigger this anomaly',
    example: 5,
  })
  @IsNotEmpty()
  duration: number;
}

/**
 * DTO for creating a heart rate domain rule
 */
export class CreateHRRuleDto {
  @ApiProperty({
    enum: HRDomainType,
    description: 'Domain type: high or low resting heart rate anomaly',
    example: HRDomainType.HIGH,
  })
  @IsEnum(HRDomainType)
  domainType: HRDomainType;

  @ApiProperty({
    enum: Gender,
    description: 'Gender of the user for which this rule applies',
    example: Gender.FEMALE,
  })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({
    description: 'Age tier category (e.g., 20s, 30s, 80s)',
    example: '80s',
  })
  @IsString()
  @IsNotEmpty()
  ageTier: string;

  @ApiProperty({
    description: 'BMI category (e.g., Underweight, Normal, Overweight, Obese)',
    example: 'Normal',
  })
  @IsString()
  @IsNotEmpty()
  bmiCategory: string;

  @ApiProperty({
    type: HRRiskLevelDto,
    description: 'Configuration for risky heart rate deviation',
  })
  @ValidateNested()
  @Type(() => HRRiskLevelDto)
  @IsObject()
  risky: HRRiskLevelDto;

  @ApiProperty({
    type: HRRiskLevelDto,
    description: 'Configuration for critical heart rate deviation',
  })
  @ValidateNested()
  @Type(() => HRRiskLevelDto)
  @IsObject()
  critical: HRRiskLevelDto;
}
