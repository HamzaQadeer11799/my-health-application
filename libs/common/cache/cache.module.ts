// libs/common/cache/cache.module.ts (or wherever your CacheModule is)
import { Module, Global } from '@nestjs/common';
import { CacheService } from './cache.service';
import { QueueModule } from '@common/queue/queue.module'; // Import QueueModule

@Global()
@Module({
  imports: [QueueModule],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
