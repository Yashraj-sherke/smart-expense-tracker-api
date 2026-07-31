import { errorResponse } from '../utils/response.util.js';

/**
 * Catch-all handler for undefined routes.
 * Must be registered AFTER all valid routes.
 */
export const notFoundHandler = (req, res, _next) => {
  return errorResponse(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
};
