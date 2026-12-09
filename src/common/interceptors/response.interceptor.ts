import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import type { Response } from 'express';
import { map, Observable } from 'rxjs';

export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const res = context.switchToHttp().getResponse<Response>();
    const startTime = new Date();
    return next.handle().pipe(
      map((data) => ({
        data,
        time: `${Number(new Date()) - Number(startTime)}ms`,
        status: res.statusCode,
        success: true,
      })),
    );
  }
}
