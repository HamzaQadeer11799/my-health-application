import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { DailyBatchRepository } from './daily-batch.repository';
import { IngestService } from './ingest.service';
import { IngestController } from './ingest.controller';
import { QueueModule } from '@common/queue/queue.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([DailyBatch]), // register entity
    QueueModule, // register BullMQ queues
    ConfigModule, // register config service
  ],
  controllers: [IngestController],
  providers: [IngestService, DailyBatchRepository],
  exports: [DailyBatchRepository, IngestService],
})
export class DailyBatchModule {}
