import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { EventEmitter2 } from '@nestjs/event-emitter';

const AUDIT_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];
const SKIP_PATHS = ['/health', '/api/docs', '/api/v1/auth/refresh'];

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly emitter?: EventEmitter2) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    if (!AUDIT_METHODS.includes(req.method) || SKIP_PATHS.some(p => req.url.startsWith(p))) {
      return next.handle();
    }

    const startedAt = Date.now();
    return next.handle().pipe(
      tap(() => {
        if (this.emitter && req.user) {
          this.emitter.emit('audit.log', {
            userId: req.user?.id,
            tenantId: req.user?.tenantId,
            action: `${req.method} ${req.route?.path ?? req.url}`,
            module: req.url.split('/')[3] ?? 'unknown',
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            duration: Date.now() - startedAt,
          });
        }
      }),
    );
  }
}
