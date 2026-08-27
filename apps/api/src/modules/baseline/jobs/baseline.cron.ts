import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BaselineQueue } from './baseline.queue';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '@common/database/entities/user.entity';
import { Repository } from 'typeorm';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { ILogger } from '@common/logger/logger.interface';

@Injectable()
export class BaselineCron {
  constructor(
    private readonly baselineQueue: BaselineQueue,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(BaselineSnapshot)
    private readonly baselineRepo: Repository<BaselineSnapshot>,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  /**
   * 🕒 Runs every day at 2 AM
   * - Fetches all users
   * - Checks when last baseline was computed
   * - Re-queues users with stale or missing baselines
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async scheduleBaselineRecomputes() {
    const users = await this.userRepo.find({ select: ['id'] });
    this.logger.log(`🕑 BaselineCron: checking ${users.length} users for recomputation`);

    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24h ago

    // One grouped query for every user's newest baseline. This used to be a
    // findOne plus a log line PER USER, so both the query count and the log
    // volume grew linearly with the user table on every run.
    const latest = await this.baselineRepo
      .createQueryBuilder('b')
      .select('b.user_id', 'userId')
      .addSelect('MAX(b.computed_at)', 'computedAt')
      .groupBy('b.user_id')
      .getRawMany<{ userId: string; computedAt: Date }>();

    const freshUserIds = new Set(
      latest.filter((row) => new Date(row.computedAt) >= cutoff).map((row) => row.userId),
    );

    const usersToUpdate = users.map((user) => user.id).filter((id) => !freshUserIds.has(id));

    if (usersToUpdate.length > 0) {
      this.logger.log(`📦 Queuing ${usersToUpdate.length} users for baseline recompute`);
      await this.baselineQueue.enqueueAllUsers(usersToUpdate);
    } else {
      this.logger.log('✨ All user baselines are fresh — no recompute needed today');
    }
  }
}
