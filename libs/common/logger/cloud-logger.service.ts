import { Injectable } from '@nestjs/common';
import { ILogger } from './logger.interface';

// Future extension for AWS CloudWatch / GCP / Datadog
@Injectable()
export class CloudLoggerService implements ILogger {
  log(message: string, context?: string): void {
    console.log(`[CloudWatch] [LOG] ${context || ''} - ${message}`);
  }

  error(message: string, trace?: string, context?: string): void {
    console.error(`[CloudWatch] [ERROR] ${context || ''} - ${message} - ${trace || ''}`);
  }

  warn(message: string, context?: string): void {
    console.warn(`[CloudWatch] [WARN] ${context || ''} - ${message}`);
  }

  debug(message: string, context?: string): void {
    console.debug(`[CloudWatch] [DEBUG] ${context || ''} - ${message}`);
  }

  verbose(message: string, context?: string): void {
    console.log(`[CloudWatch] [VERBOSE] ${context || ''} - ${message}`);
  }
}
