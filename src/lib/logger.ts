export type LogLevel = "info" | "warn" | "error";

export interface LogContext {
  [key: string]: unknown;
}

const sensitiveKeyPattern = /(secret|token|password|api[-_]?key|authorization|cookie|message|body|email)/i;
const maxValueLength = 200;

function sanitizeValue(key: string, value: unknown): unknown {
  if (sensitiveKeyPattern.test(key)) {
    return "[redacted]";
  }

  if (typeof value === "string") {
    return value.length > maxValueLength ? `${value.slice(0, maxValueLength)}…` : value;
  }

  if (typeof value === "number" || typeof value === "boolean" || value === null) {
    return value;
  }

  if (value instanceof Error) {
    return value.message;
  }

  if (typeof value === "object") {
    return "[object]";
  }

  return undefined;
}

export function sanitizeLogContext(context?: LogContext): LogContext {
  if (!context) {
    return {};
  }

  const sanitized: LogContext = {};

  for (const [key, value] of Object.entries(context)) {
    const result = sanitizeValue(key, value);

    if (result !== undefined) {
      sanitized[key] = result;
    }
  }

  return sanitized;
}

export function buildLogPayload(
  level: LogLevel,
  event: string,
  context?: LogContext,
): LogContext & { timestamp: string; level: LogLevel; event: string } {
  return {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...sanitizeLogContext(context),
  };
}

export function logEvent(level: LogLevel, event: string, context?: LogContext) {
  const payload = buildLogPayload(level, event, context);
  const line = JSON.stringify(payload);

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.info(line);
}

export const logger = {
  info: (event: string, context?: LogContext) => logEvent("info", event, context),
  warn: (event: string, context?: LogContext) => logEvent("warn", event, context),
  error: (event: string, context?: LogContext) => logEvent("error", event, context),
};
