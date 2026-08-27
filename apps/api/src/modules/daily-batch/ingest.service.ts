import { Injectable, Inject } from '@nestjs/common';
import { Queue } from 'bullmq';
import { DailyBatchRepository } from './daily-batch.repository';
import { IngestDailyRawDto } from './dto/ingest-daily-raw.dto';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { ILogger } from '@common/logger/logger.interface';

@Injectable()
export class IngestService {
  constructor(
    private readonly dailyBatchRepo: DailyBatchRepository,
    @Inject('PARSE_QUEUE') private readonly parseQueue: Queue,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  /**
   * Ingest a new raw data batch from device source
   */
  async ingestDailyRaw(dto: IngestDailyRawDto, userId: string): Promise<DailyBatch> {
    if (dto.checksum && userId && dto.dayId) {
      const existing = await this.dailyBatchRepo.findByChecksum(userId, dto.dayId, dto.checksum);
      if (existing) {
        // Log the id only. Stringifying the batch pulled its entire rawJson
        // payload (up to the 50mb body limit) through the log pipeline on
        // every duplicate ingest, which is the retry path clients hit most.
        this.logger.log(
          `Duplicate daily batch ${existing.id} for user ${userId}, skipping ingest`,
          IngestService.name,
        );
        return existing; // prevent duplicate
      }
    }

    const batch = await this.dailyBatchRepo.createAndSave({
      userId: userId,
      user: {
        id: userId,
      },
      productId: dto.productId,
      source: dto.source,
      rawJson: dto.raw,
      checksum: dto.checksum,
      dayId: dto.dayId,
      sourceTimezone: dto.source_timezone,
      generatedAt: dto.generatedAtISO ? new Date(dto.generatedAtISO) : null,
      ingestedAt: new Date(),
      status: 'pending',
    } as Partial<DailyBatch>);
    this.logger.log(
      `before Ingested new daily batch ${batch.id} for user ${batch.userId}`,
      IngestService.name,
    );
    // enqueue job for background parsing
    await this.parseQueue.add(
      'parse',
      { batchId: batch.id },
      { removeOnComplete: true, attempts: 3 },
    );
    this.logger.log(
      `Ingested new daily batch ${batch.id} for user ${batch.userId}`,
      IngestService.name,
    );
    return batch;
  }

  /**
   * Get a list of all batches for a specific user
   */
  async getUserBatches(userId: string, limit?: number, offset?: number): Promise<DailyBatch[]> {
    return this.dailyBatchRepo.findByUser(userId, limit, offset);
  }

  /**
   * Get a single batch with optional details
   */
  async getBatchById(batchId: string, withRelations = false): Promise<DailyBatch | null> {
    return this.dailyBatchRepo.findById(batchId, withRelations);
  }

  async retryBatch(batchId: string): Promise<void> {
    const batch = await this.dailyBatchRepo.findById(batchId);
    if (!batch) throw new Error('Batch not found');

    await this.parseQueue.add(
      'parse',
      { batchId: batch.id },
      { removeOnComplete: true, attempts: 3 },
    );
  }
}
