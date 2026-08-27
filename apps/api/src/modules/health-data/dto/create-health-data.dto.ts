// src/health-app/dto/create-health-app.dto.ts
import { IsString, IsNumber, IsNotEmpty, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class BloodPressure {
  @IsNumber()
  systolic: number;

  @IsNumber()
  diastolic: number;
}

export class CreateHealthAppDto {
  @ValidateNested()
  @Type(() => BloodPressure)
  bloodPressure: BloodPressure;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 98 })
  bloodOxygen: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 98.6 })
  bodyTemperature: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 80 })
  heartRate: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'iyzil' })
  tag: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'user123' })
  userId: string;

  @IsBoolean()
  @ApiProperty({ example: false, required: false, default: false })
  isDanger?: boolean;

  @IsBoolean()
  @ApiProperty({ example: false, required: false, default: false })
  isRisk?: boolean;
}

export class RequestHealthValues {
  @IsNotEmpty()
  @IsBoolean()
  isRisk: boolean;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'user123' })
  userId: string;
}
