import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from '@common/queue/queue.module';
import { AnomalyDetectionModule } from '@modules/anomaly-detection/anomaly-detection.module';
import { ParseDailyBatchProcessor } from './parse-daily-batch.processor';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { StepMinute } from '@common/database/entities/step-minute.entity';
import { SleepSegment } from '@common/database/entities/sleep-segment.entity';
import { DatabaseModule } from '@common/database/database.module';
import { BullModule } from '@nestjs/bullmq';
import { BaselineProcessor } from './baseline.processor';
import { BaselineModule } from '@modules/baseline/baseline.module';
import { LoggerModule } from '@common/logger/logger.module';
import { BullMQConfigModule } from '@common/bullmq/bullmq.module';
import { FirebaseModule } from '@modules/firebase/firebase.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: false, // Allow reading from environment
      envFilePath: '.env',
    }),
    BullMQConfigModule, // Add this FIRST
    BullModule.registerQueue({ name: 'parse_daily_batch' }),
    BullModule.registerQueue({ name: 'baseline' }),
    DatabaseModule,
    TypeOrmModule.forFeature([DailyBatch, VitalSample, StepMinute, SleepSegment]),
    QueueModule,
    AnomalyDetectionModule,
    BaselineModule,
    LoggerModule,
    FirebaseModule,
  ],
  providers: [ParseDailyBatchProcessor, BaselineProcessor],
})
export class WorkerModule {}
