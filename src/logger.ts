type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

const COLORS: Record<LogLevel, string> = {
  debug: '\x1b[36m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
};

const RESET = '\x1b[0m';
const DIM = '\x1b[2m';

function timestamp(): string {
  const d = new Date();
  return d.toISOString().slice(11, 23);
}

function prettyPrint(data: Record<string, unknown>): string {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined);
  if (!entries.length) return '';
  return ' ' + entries.map(([k, v]) => `${DIM}${k}=${RESET}${formatVal(v)}`).join(' ');
}

function formatVal(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v instanceof Error) return v.message;
  return JSON.stringify(v);
}

export const logger = {
  level: (process.env.LOG_LEVEL || 'debug') as LogLevel,

  log(level: LogLevel, message: string, data?: Record<string, unknown>) {
    if (LEVELS[level] < LEVELS[this.level]) return;

    const color = COLORS[level];
    const label = level.toUpperCase().padEnd(5);

    const line = `${DIM}${timestamp()}${RESET} ${color}${label}${RESET} ${message}${data ? prettyPrint(data) : ''}`;
    const dest = level === 'error' ? process.stderr : process.stdout;
    dest.write(line + '\n');
  },

  debug(message: string, data?: Record<string, unknown>) { this.log('debug', message, data); },
  info(message: string, data?: Record<string, unknown>) { this.log('info', message, data); },
  warn(message: string, data?: Record<string, unknown>) { this.log('warn', message, data); },
  error(message: string, data?: Record<string, unknown>) { this.log('error', message, data); },
};
