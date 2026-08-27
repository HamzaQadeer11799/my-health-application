import { Injectable } from '@nestjs/common';
import { ILogger } from './logger.interface';
import * as winston from 'winston';
import 'winston-daily-rotate-file';

@Injectable()
export class LocalLoggerService implements ILogger {
  private readonly logger: winston.Logger;

  constructor() {
    const dailyRotateFileTransport = new winston.transports.DailyRotateFile({
      filename: 'logs/%DATE%-app.log', // Logs saved as 2025-10-31-app.log
      datePattern: 'YYYY-MM-DD', // Daily rotation
      zippedArchive: true, // Compress old logs
      maxFiles: '7d', // Keep only last 14 days
      level: 'info', // Minimum level
    });

    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'debug',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ level, message, timestamp }) => {
          return `[${timestamp}] [${level.toUpperCase()}]: ${message}`;
        }),
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
        }),
        dailyRotateFileTransport,
        // Optional: separate error logs
        new winston.transports.DailyRotateFile({
          filename: 'logs/%DATE%-error.log',
          datePattern: 'YYYY-MM-DD',
          level: 'error',
          zippedArchive: true,
          maxFiles: '30d',
        }),
      ],
    });
  }

  log(message: string, context?: string): void {
    this.logger.info(this.format(message, context));
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(this.format(`${message} - ${trace || ''}`, context));
  }

  warn(message: string, context?: string): void {
    this.logger.warn(this.format(message, context));
  }

  debug(message: string, context?: string): void {
    this.logger.debug(this.format(message, context));
  }

  verbose(message: string, context?: string): void {
    this.logger.verbose(this.format(message, context));
  }

  private format(message: string, context?: string): string {
    return context ? `[${context}] ${message}` : message;
  }
}
