import { Inject, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ILogger } from '@common/logger/logger.interface';

@Injectable()
export class BaselineQueue {
  constructor(
    @InjectQueue('baseline') private readonly queue: Queue,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  async enqueueUserBaseline(userId: string) {
    this.logger.log(`Enqueuing baseline compute job for user ${userId}`);
    await this.queue.add('computeBaseline', { userId }, { attempts: 2, removeOnComplete: true });
  }

  async enqueueAllUsers(userIds: string[]) {
    for (const userId of userIds) {
      await this.enqueueUserBaseline(userId);
    }
  }
}
