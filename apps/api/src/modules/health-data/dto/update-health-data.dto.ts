import { PartialType } from '@nestjs/mapped-types';
import { CreateHealthAppDto } from './create-health-data.dto';

export class UpdateHealthDatumDto extends PartialType(CreateHealthAppDto) {}
