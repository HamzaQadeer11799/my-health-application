import { PartialType } from '@nestjs/swagger';
import { CreateHeartRateBaselineDto } from './create-heart-rate-baseline.dto';

export class UpdateHeartRateBaselineDto extends PartialType(CreateHeartRateBaselineDto) {}
