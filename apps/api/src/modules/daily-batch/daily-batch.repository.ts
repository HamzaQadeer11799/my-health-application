import { Injectable } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';

/** Page size for batch listings when the caller does not ask for one. */
export const DEFAULT_BATCH_PAGE = 50;
/** Hard ceiling, so a caller cannot ask for the whole table back. */
export const MAX_BATCH_PAGE = 200;

@Injectable()
export class DailyBatchRepository extends Repository<DailyBatch> {
  constructor(private readonly dataSource: DataSource) {
    super(DailyBatch, dataSource.createEntityManager());
  }

  /**
   * Find existing batch by checksum (idempotency support)
   */
  async findByChecksum(
    userId: string,
    dayId: string,
    checksum: string,
  ): Promise<DailyBatch | null> {
    return this.findOne({
      where: { userId, dayId, checksum },
    });
  }

  /**
   * Create and persist a new DailyBatch
   */
  async createAndSave(data: Partial<DailyBatch>): Promise<DailyBatch> {
    const batch = this.create(data);
    return this.save(batch);
  }

  /**
   * Get all daily batches for a specific user
   */
  async findByUser(userId: string, limit = DEFAULT_BATCH_PAGE, offset = 0): Promise<DailyBatch[]> {
    return this.find({
      where: { userId },
      order: { ingestedAt: 'DESC' },
      // Unbounded before: every batch the user had ever sent, each carrying its
      // full rawJson jsonb, loaded into the heap and then serialised for the
      // response. That grew forever on a fixed heap.
      take: Math.min(Math.max(limit, 1), MAX_BATCH_PAGE),
      skip: Math.max(offset, 0),
    });
  }

  /**
   * Find a batch by ID (with optional relations)
   */
  async findById(batchId: string, withRelations = false): Promise<DailyBatch | null> {
    return this.findOne({
      where: { id: batchId },
      relations: withRelations
        ? ['samples', 'stepMinutes', 'daylightMinutes', 'sleepSegments']
        : [],
      // These four are minute-grain collections. TypeORM's default 'join'
      // strategy loads them in ONE query, so the four LEFT JOINs multiply out
      // to a cartesian product (1440 step minutes x 1440 daylight minutes for a
      // single day) that has to be materialised in memory before dedup. The
      // 'query' strategy issues one query per relation instead: same result,
      // linear rows.
      relationLoadStrategy: 'query',
    });
  }

  /**
   * Mark a batch as processed (optional for worker tracking)
   */
  async markParsed(batchId: string): Promise<void> {
    await this.update({ id: batchId }, { status: 'parsed' });
  }
}
