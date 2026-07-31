import logger from '../config/logger.js';
import { errorResponse } from '../utils/response.util.js';

/**
 * Centralized error-handling middleware.
 * All errors thrown or passed via next(err) end up here.
 *
 * @param {Error} err - The error object.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || [];

  // Log unexpected (non-operational) errors with full stack
  if (statusCode === 500) {
    logger.error(err);
  }

  return errorResponse(res, statusCode, message, errors);
};
