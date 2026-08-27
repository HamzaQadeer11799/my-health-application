// libs/common/queue/queue.module.ts
import { Module, Global } from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { ConfigService, ConfigModule } from '@nestjs/config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'REDIS_CONNECTION',
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('REDIS_URL');
        console.log('🔌 Connecting to Redis from QueueModule:', url);

        if (!url) {
          throw new Error('REDIS_URL is not defined in environment variables');
        }

        const useTls = url.startsWith('rediss://');

        const redis = new IORedis(url, {
          maxRetriesPerRequest: null,
          enableReadyCheck: false,
          tls: useTls ? { rejectUnauthorized: false } : undefined,
          retryStrategy(times) {
            const delay = Math.min(times * 50, 2000);
            console.log(`🔄 Redis retry attempt ${times}, waiting ${delay}ms`);
            return delay;
          },
          reconnectOnError(err) {
            console.error('❌ Redis reconnection error:', err.message);
            return true;
          },
        });

        redis.on('connect', () => {
          console.log('✅ Redis connected successfully');
        });

        redis.on('ready', () => {
          console.log('✅ Redis is ready');
        });

        redis.on('error', (err) => {
          console.error('❌ Redis connection error:', err.message);
        });

        return redis;
      },
      inject: [ConfigService],
    },
    {
      provide: 'PARSE_QUEUE',
      useFactory: (redis) => {
        return new Queue('parse_daily_batch', {
          connection: redis,
        });
      },
      inject: ['REDIS_CONNECTION'],
    },
  ],
  exports: ['REDIS_CONNECTION', 'PARSE_QUEUE'],
})
export class QueueModule {}
