import { Global, Module } from '@nestjs/common';
import { LocalLoggerService } from './local-logger.service';
import { CloudLoggerService } from './cloud-logger.service';

@Global()
@Module({
  providers: [
    {
      provide: 'LOGGER_SERVICE',
      useClass: process.env.LOG_MODE === 'cloud' ? CloudLoggerService : LocalLoggerService,
    },
  ],
  exports: ['LOGGER_SERVICE'],
})
export class LoggerModule {}
