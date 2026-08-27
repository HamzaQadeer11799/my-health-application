import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { User } from '@common/database/entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';
import { PredictionService } from '@modules/prediction/prediction.service';

@Processor('prediction')
export class PredictionProcessor {
  private readonly logger = new Logger(PredictionProcessor.name);

  constructor(
    private readonly predictionService: PredictionService,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  @Process('daily-run')
  async dailyRun(job: Job) {
    this.logger.log(`Starting daily prediction run ${JSON.stringify(job.data)}`);
    const users = await this.userRepo.find({ select: ['id'] });
    for (const u of users) {
      try {
        await this.predictionService.generateInsightReport(u.id);
      } catch (err) {
        this.logger.error('Prediction failed for user=' + u.id + ' - ' + err.message);
      }
    }
    this.logger.log('Daily prediction run completed');
  }
}
