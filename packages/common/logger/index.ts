export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

export class Logger {
  constructor(private readonly serviceName: string) {}

  private formatMessage(level: LogLevel, message: string, context?: any, correlationId?: string): string {
    const timestamp = new Date().toISOString();
    const corr = correlationId ? ` [CorrelationID: ${correlationId}]` : '';
    const ctx = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level}] [${this.serviceName}]${corr}: ${message}${ctx}`;
  }

  debug(message: string, context?: any, correlationId?: string): void {
    console.debug(this.formatMessage(LogLevel.DEBUG, message, context, correlationId));
  }

  info(message: string, context?: any, correlationId?: string): void {
    console.log(this.formatMessage(LogLevel.INFO, message, context, correlationId));
  }

  warn(message: string, context?: any, correlationId?: string): void {
    console.warn(this.formatMessage(LogLevel.WARN, message, context, correlationId));
  }

  error(message: string, error?: any, context?: any, correlationId?: string): void {
    const errDetails = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error;
    console.error(this.formatMessage(LogLevel.ERROR, message, { ...context, error: errDetails }, correlationId));
  }
}
