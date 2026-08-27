import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnomalyDetectionService } from './anomaly-detection.service';
import { AnomalyEvent } from '@common/database/entities/anomaly-event.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { User } from '@common/database/entities/user.entity';
import { AnomalyDetectionController } from '@modules/anomaly-detection/anomaly-detection.controller';
import { NotificationModule } from '../notification/notification.module';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { BaselinePercentile } from '@common/database/entities/baseline-percentile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AnomalyEvent,
      VitalSample,
      User,
      BaselineSnapshot,
      BaselinePercentile,
    ]),
    NotificationModule,
  ],
  controllers: [AnomalyDetectionController],
  providers: [AnomalyDetectionService],
  exports: [AnomalyDetectionService],
})
export class AnomalyDetectionModule {}
