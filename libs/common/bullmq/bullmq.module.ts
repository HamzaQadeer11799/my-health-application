import { Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('REDIS_URL');

        console.log('=== BULLMQ CONFIG ===');
        console.log('REDIS_URL:', redisUrl);
        if (!redisUrl) {
          throw new Error('❌ REDIS_URL environment variable is not set!');
        }

        const useTls = redisUrl.startsWith('rediss://');
        console.log('Using TLS:', useTls);

        return {
          connection: {
            url: redisUrl,
            tls: useTls ? { rejectUnauthorized: false } : undefined,
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  exports: [BullModule],
})
export class BullMQConfigModule {}
