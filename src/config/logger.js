import winston from 'winston';
import { NODE_ENV } from './constants.js';

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Custom log format: "[TIMESTAMP] LEVEL: message"
 * Clean, readable, and consistent.
 */
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `[${timestamp}] ${level}: ${stack || message}`;
});

/**
 * Winston logger instance.
 *
 * - Development: colorized console output at 'debug' level.
 * - Test: silent to prevent noisy test output.
 * - Production: plain console output at 'info' level (JSON transport could be added).
 */
const logger = winston.createLogger({
  level: NODE_ENV === 'development' ? 'debug' : 'info',
  silent: NODE_ENV === 'test',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  ),
  transports: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        logFormat,
      ),
    }),
  ],
});

export default logger;
