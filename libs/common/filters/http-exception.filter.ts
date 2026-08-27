import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ILogger } from '../logger/logger.interface';

interface ErrorResponse {
  success: boolean;
  message: string;
  error?: string;
  statusCode: number;
  timestamp?: string;
  path?: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(@Inject('LOGGER_SERVICE') private readonly logger: ILogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error: string | undefined;

    // Handle HTTP exceptions (thrown by NestJS)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || message;
        error = responseObj.error;

        // Handle validation errors (class-validator)
        if (Array.isArray(responseObj.message)) {
          message = responseObj.message.join(', ');
        }
      }
    }
    // Handle other errors (database, etc.)
    else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;

      // Log unexpected errors with stack trace
      this.logger.error(
        `Unhandled error: ${exception.message}`,
        exception.stack || 'No stack trace available',
      );
    } else {
      // Handle non-Error exceptions
      this.logger.error(`Unknown error occurred  ${JSON.stringify(exception)}`, String(exception));
    }

    const errorResponse: ErrorResponse = {
      success: false,
      message,
      error,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log all errors with appropriate level
    if (status >= 500) {
      this.logger.error(
        `[${status}] ${request.method} ${request.url}`,
        JSON.stringify(errorResponse),
      );
    } else if (status >= 400) {
      this.logger.warn(`[${status}] ${request.method} ${request.url} - ${message}`);
    }

    response.status(status).json(errorResponse);
  }
}
