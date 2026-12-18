export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/**
 * Small structured logger. Debug/info output is suppressed in production builds
 * so internals are not exposed to players.
 */
class Logger {
  private threshold: LogLevel = import.meta.env?.PROD ? 'warn' : 'debug';
  private sink: Pick<Console, 'debug' | 'info' | 'warn' | 'error'> = console;

  setLevel(level: LogLevel): void {
    this.threshold = level;
  }

  /** Test helper: route logs elsewhere. */
  setSink(sink: Pick<Console, 'debug' | 'info' | 'warn' | 'error'>): void {
    this.sink = sink;
  }

  log(
    level: LogLevel,
    scope: string,
    message: string,
    data?: Readonly<Record<string, unknown>>,
  ): void {
    if (LEVEL_ORDER[level] < LEVEL_ORDER[this.threshold]) return;
    const payload = data ? ` ${JSON.stringify(data)}` : '';
    this.sink[level](`[${scope}] ${message}${payload}`);
  }

  debug(scope: string, message: string, data?: Readonly<Record<string, unknown>>): void {
    this.log('debug', scope, message, data);
  }

  info(scope: string, message: string, data?: Readonly<Record<string, unknown>>): void {
    this.log('info', scope, message, data);
  }

  warn(scope: string, message: string, data?: Readonly<Record<string, unknown>>): void {
    this.log('warn', scope, message, data);
  }

  error(scope: string, message: string, data?: Readonly<Record<string, unknown>>): void {
    this.log('error', scope, message, data);
  }
}

export const logger = new Logger();
