type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEvent<TPayload = Record<string, unknown>> {
  timestamp: string;
  level: LogLevel;
  action: string;
  durationMs?: number;
  payload?: TPayload;
}

function emit(event: LogEvent) {
  const line = JSON.stringify(event);
  // eslint-disable-next-line no-console
  console.log(line);
}

export function logEvent(action: string, payload: Record<string, unknown> = {}, level: LogLevel = 'info') {
  emit({
    timestamp: new Date().toISOString(),
    level,
    action,
    payload,
  });
}

export function withDuration<T>(action: string, run: () => T, payload?: Record<string, unknown>): T {
  const start = performance.now();
  try {
    return run();
  } finally {
    const durationMs = Math.round(performance.now() - start);
    emit({
      timestamp: new Date().toISOString(),
      level: 'info',
      action,
      durationMs,
      payload: payload ?? {},
    });
  }
}
