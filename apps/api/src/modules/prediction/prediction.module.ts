import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PredictionController } from './prediction.controller';
import { PredictionService } from './prediction.service';
import { OpenAIProvider } from './providers/openai.provider';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { PredictionReport } from '@common/database/entities/prediction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PredictionReport, VitalSample, BaselineSnapshot])],
  controllers: [PredictionController],
  providers: [PredictionService, OpenAIProvider],
  exports: [PredictionService],
})
export class PredictionModule {}
