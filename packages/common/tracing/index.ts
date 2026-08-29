import { Request, Response, NextFunction } from 'express';

export const CORRELATION_HEADER = 'x-correlation-id';

export function generateCorrelationId(): string {
  return `req_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
}

export function correlationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const correlationId = (req.headers[CORRELATION_HEADER] as string) || generateCorrelationId();
  req.headers[CORRELATION_HEADER] = correlationId;
  res.setHeader(CORRELATION_HEADER, correlationId);
  (req as any).correlationId = correlationId;
  next();
}
