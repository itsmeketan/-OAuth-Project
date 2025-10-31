import winston from 'winston';
import 'winston-daily-rotate-file';
import path from 'path';

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

// Custom format for console output
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

// Create logs directory if it doesn't exist
const logsDir = 'logs';

// Transport for errors
const errorRotateTransport = new winston.transports.DailyRotateFile({
  filename: path.join(logsDir, 'error-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '14d',
  level: 'error',
});

// Transport for all logs
const combinedRotateTransport = new winston.transports.DailyRotateFile({
  filename: path.join(logsDir, 'combined-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '14d',
});

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp(),
    errors({ stack: true }),
    json()
  ),
  defaultMeta: { service: 'oauth-mern' },
  transports: [
    errorRotateTransport,
    combinedRotateTransport
  ]
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: combine(
      colorize(),
      timestamp(),
      logFormat
    )
  }));
}

// morgan stream compatibility
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  }
};

// Export convenience methods
export const logError = (error, additionalInfo = {}) => {
  logger.error({ 
    message: error.message,
    stack: error.stack,
    ...additionalInfo
  });
};

export const logInfo = (message, additionalInfo = {}) => {
  logger.info({
    message,
    ...additionalInfo
  });
};

export const logWarning = (message, additionalInfo = {}) => {
  logger.warn({
    message,
    ...additionalInfo
  });
};

export const logDebug = (message, additionalInfo = {}) => {
  logger.debug({
    message,
    ...additionalInfo
  });
};

export default logger;
