import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { ILogger } from '../../../libs/common/logger/logger.interface';
import { Throttle } from '@nestjs/throttler';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  @Get()
  @Throttle({ default: { limit: 15, ttl: 6000 } }) // 5 requests / 30 seconds
  getHello(): string {
    this.logger.error('Hello endpoint called test', AppController.name);
    return this.appService.getHello();
  }
}
