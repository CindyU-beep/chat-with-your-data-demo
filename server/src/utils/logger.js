/**
 * Centralized Logging Service
 * Provides structured logging with proper levels and formatting
 */

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL 
      ? LOG_LEVELS[process.env.LOG_LEVEL.toUpperCase()] 
      : (process.env.NODE_ENV === 'production' ? LOG_LEVELS.INFO : LOG_LEVELS.DEBUG);
  }

  /**
   * Format log message with timestamp and context
   */
  _format(level, message, context = {}, correlationId) {
    const timestamp = new Date().toISOString();
    const formatted = {
      timestamp,
      level,
      message,
      ...(correlationId && { correlationId }),
      ...context
    };
    
    // In development, pretty print; in production, JSON
    if (process.env.NODE_ENV === 'production') {
      return JSON.stringify(formatted);
    }
    
    const emoji = {
      ERROR: '❌',
      WARN: '⚠️',
      INFO: 'ℹ️',
      DEBUG: '🔍'
    }[level] || '📝';
    
    const contextStr = Object.keys(context).length > 0 
      ? `\n  ${JSON.stringify(context, null, 2)}` 
      : '';
    
    return `${emoji} [${timestamp}] ${level}: ${message}${contextStr}`;
  }

  error(message, context, correlationId) {
    if (this.level >= LOG_LEVELS.ERROR) {
      console.error(this._format('ERROR', message, context, correlationId));
    }
  }

  warn(message, context, correlationId) {
    if (this.level >= LOG_LEVELS.WARN) {
      console.warn(this._format('WARN', message, context, correlationId));
    }
  }

  info(message, context, correlationId) {
    if (this.level >= LOG_LEVELS.INFO) {
      console.log(this._format('INFO', message, context, correlationId));
    }
  }

  debug(message, context, correlationId) {
    if (this.level >= LOG_LEVELS.DEBUG) {
      console.log(this._format('DEBUG', message, context, correlationId));
    }
  }

  /**
   * Log with dynamic level
   */
  log(level, message, context, correlationId) {
    switch (level.toLowerCase()) {
      case 'error':
        return this.error(message, context, correlationId);
      case 'warn':
        return this.warn(message, context, correlationId);
      case 'info':
        return this.info(message, context, correlationId);
      case 'debug':
        return this.debug(message, context, correlationId);
      default:
        return this.info(message, context, correlationId);
    }
  }
}

export const logger = new Logger();

// Maintain backward compatibility with existing code
export function structuredLog(level, message, context = {}, correlationId) {
  logger.log(level, message, context, correlationId);
}
