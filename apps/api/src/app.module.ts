import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from '@modules/auth/auth.module';
import { UsersModule } from '@modules/users/users.module';
import { LoggerModule } from '@common/logger/logger.module';
import { DatabaseModule } from '@common/database/database.module';
import { DailyBatchModule } from '@modules/daily-batch/daily-batch.module';
import { QueueModule } from '@common/queue/queue.module';
import { ConfigModule } from '@nestjs/config';
import { AnomalyDetectionModule } from '@modules/anomaly-detection/anomaly-detection.module';
import { NotificationModule } from '@modules/notification/notification.module';
import { SocketModule } from '@common/sockets/socket.module';
import { BaselineModule } from '@modules/baseline/baseline.module';
import { ScheduleModule } from '@nestjs/schedule';
import { HeartRateDomainRuleModule } from './modules/heart-rate-domain-rule/heart-rate-domain-rule.module';
import { VitalsModule } from '@modules/vitals/vitals.module';
import { ProductModule } from '@modules/products/product.module';
import { BullMQConfigModule } from '@common/bullmq/bullmq.module';
import { BullModule } from '@nestjs/bullmq';
import { CacheModule } from '@common/cache/cache.module';
// import { PredictionModule } from './modules/prediction/prediction.module';
import { FirebaseModule } from './modules/firebase/firebase.module';
import { HealthDataModule } from '@modules/health-data/health-data.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: false, // Allow reading from environment
      envFilePath: '.env',
    }),
    AuthModule,
    UsersModule,
    LoggerModule,
    DatabaseModule,
    CacheModule,
    DailyBatchModule,
    QueueModule,
    BullMQConfigModule, // Add this FIRST
    BullModule.registerQueue({ name: 'parse_daily_batch' }),
    BullModule.registerQueue({ name: 'baseline' }),
    // ... rest of your modules
    AnomalyDetectionModule,
    NotificationModule,
    SocketModule,
    BaselineModule,
    ScheduleModule.forRoot(),
    HeartRateDomainRuleModule,
    VitalsModule,
    ProductModule,
    FirebaseModule,
    HealthDataModule,
    // PredictionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
