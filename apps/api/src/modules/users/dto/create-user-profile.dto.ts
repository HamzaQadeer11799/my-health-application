import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Gender } from '@common/database/entities/enums';
import { BloodType } from '@common/enums/index.enum';

export class HeightDto {
  @ApiProperty({
    example: 175,
    description:
      'Height value. If unit=cm → centimeters; if unit=in → inches; if unit=ft → feet only.',
  })
  @IsNumber()
  value: number;

  @ApiProperty({
    example: 'cm',
    enum: ['cm', 'in', 'ft'],
    description: 'Unit of height input.',
  })
  @IsString()
  @IsIn(['cm', 'in', 'ft'])
  unit: 'cm' | 'in' | 'ft';
}

export class WeightDto {
  @ApiProperty({
    example: 70,
    description: 'Weight value. If unit=kg → kilograms; if unit=lbs → pounds.',
  })
  @IsNumber()
  value: number;

  @ApiProperty({
    example: 'kg',
    enum: ['kg', 'lbs'],
    description: 'Unit of weight input.',
  })
  @IsString()
  @IsIn(['kg', 'lbs'])
  unit: 'kg' | 'lbs';
}

class HealthMetricsDto {
  @ApiPropertyOptional({ example: BloodType.A_POSITIVE })
  @IsOptional()
  @IsEnum(BloodType)
  blood_group?: BloodType;

  @ApiPropertyOptional({ type: HeightDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => HeightDto)
  height?: HeightDto;

  @ApiPropertyOptional({ type: WeightDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => WeightDto)
  weight?: WeightDto;
}

class PersonalInfoDto {
  @ApiPropertyOptional({ example: '1996-05-15' })
  @IsOptional()
  @IsDateString({ strict: true })
  date_of_birth?: string;

  @ApiPropertyOptional({ enum: Gender, example: 'male' })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;
}

class OccupationDto {
  @ApiProperty({ example: 'officeWorker' })
  @IsString()
  category: string;

  @ApiProperty({ example: 'Office Worker' })
  @IsString()
  title: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  is_custom: boolean;
}

// Main DTO
export class CreateOrUpdateUserProfileDto {
  @ApiPropertyOptional({ type: PersonalInfoDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => PersonalInfoDto)
  personal_info?: PersonalInfoDto;

  @ApiPropertyOptional({ type: HealthMetricsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => HealthMetricsDto)
  health_metrics?: HealthMetricsDto;

  @ApiPropertyOptional({ example: 'Allergic to penicillin. Had appendectomy in 2020.' })
  @IsOptional()
  @IsString()
  medical_notes?: string;

  @ApiPropertyOptional({ type: OccupationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => OccupationDto)
  occupation?: OccupationDto;

  @ApiPropertyOptional({
    example: ['morningWalk', 'yogaStretching', 'workoutGym'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  routines?: string[];

  @ApiPropertyOptional({
    example: false,
    description: 'Indicates whether a smartwatch is connected to the user profile',
  })
  @IsOptional()
  @IsBoolean()
  is_watch_connected?: boolean;
}
