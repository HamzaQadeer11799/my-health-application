import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface ResponseFormat<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ResponseFormat<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ResponseFormat<T>> {
    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'success' in data && data.success === false) {
          return data as any;
        }

        return {
          success: true,
          message:
            typeof data === 'object' && data && 'message' in data
              ? ((data as any).message ?? 'Request successful')
              : 'Request successful',
          data: typeof data === 'object' && data && 'data' in data ? (data as any).data : data,
        };
      }),
    );
  }
}
