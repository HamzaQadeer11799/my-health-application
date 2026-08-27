import { Job } from 'bullmq';
import { BaselineService } from '../../api/src/modules/baseline/baseline.service';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { ILogger } from '@common/logger/logger.interface';
import { Inject } from '@nestjs/common';

@Processor('baseline')
export class BaselineProcessor extends WorkerHost {
  constructor(
    private readonly baselineService: BaselineService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {
    super();
  }
  @OnWorkerEvent('ready')
  onReady() {
    console.log('✅ Worker ready for queue baseline');
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    console.log(`▶️ Started job ${job.id}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(`✅ Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    console.error(`❌ Job ${job.id} failed:`, err);
  }

  async process(job: Job<{ userId: string }>, token?: string): Promise<any> {
    const { userId } = job.data;
    this.logger.log(`Computing baseline for user ${userId} token=${token}`);
    try {
      await this.baselineService.computeUserBaseline({ userId, days: 7 });
      this.logger.log(`Baseline updated for user ${userId}`);
    } catch (err) {
      this.logger.error(`Error computing baseline for ${userId}: ${err?.message ?? err}`);
      throw err;
    }
  }
}
