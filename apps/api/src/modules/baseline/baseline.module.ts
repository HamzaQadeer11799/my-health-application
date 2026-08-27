import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BaselineService } from './baseline.service';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { BaselinePercentile } from '@common/database/entities/baseline-percentile.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { BaselineController } from './baseline.controller';
import { BaselineRepository } from './baseline.repository';
import { BullModule } from '@nestjs/bullmq';
import { BaselineQueue } from './jobs/baseline.queue';
import { BaselineCron } from './jobs/baseline.cron';
import { User } from '@common/database/entities/user.entity';
import { HeartRateDomainRule } from '@common/database/entities/hr-domain-rules.entity';
import { HeartRateBaselineController } from './static-heart-rate/heart-rate-baseline.controller';
import { HeartRateBaselineService } from './static-heart-rate/heart-rate-baseline.service';
import { HeartRateBaseline } from '@common/database/entities/heart-rate-baseline.entity';
import { DailyFeelingStatus } from '@common/database/entities/daily_feeling_status.entity';
import { CacheModule } from '@common/cache/cache.module';
import { UserCustomBaseline } from '@common/database/entities/user-custom-baseline.entity';

@Module({
  imports: [
    CacheModule,
    TypeOrmModule.forFeature([
      BaselineSnapshot,
      BaselinePercentile,
      VitalSample,
      User,
      HeartRateDomainRule,
      HeartRateBaseline,
      DailyFeelingStatus,
      UserCustomBaseline,
    ]),
    BullModule.registerQueue({ name: 'baseline' }),
  ],
  controllers: [BaselineController, HeartRateBaselineController],
  providers: [
    BaselineService,
    BaselineRepository,
    BaselineQueue,
    BaselineCron,
    HeartRateBaselineService,
  ],
  exports: [BaselineService],
})
export class BaselineModule {}
