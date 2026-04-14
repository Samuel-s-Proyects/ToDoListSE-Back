import { logger as firebaseLogger } from "firebase-functions";

export type LogContext = Record<string, unknown>;

interface Logger {
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
  debug(message: string, context?: LogContext): void;
}

function formatLog(message: string, context?: LogContext): [string, ...unknown[]] {
  if (context && Object.keys(context).length > 0) {
    return [message, context];
  }
  return [message];
}

export const logger: Logger = {
  info(message: string, context?: LogContext): void {
    firebaseLogger.info(...formatLog(message, context));
  },
  warn(message: string, context?: LogContext): void {
    firebaseLogger.warn(...formatLog(message, context));
  },
  error(message: string, context?: LogContext): void {
    firebaseLogger.error(...formatLog(message, context));
  },
  debug(message: string, context?: LogContext): void {
    firebaseLogger.debug(...formatLog(message, context));
  },
};
