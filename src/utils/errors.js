/**
 * Custom application error for operational errors.
 *
 * Operational errors are expected (bad input, not found, etc.)
 * and should return meaningful HTTP responses without logging a stack trace.
 *
 * Usage:
 *   throw new AppError('Expense not found', 404);
 *   throw new AppError('Validation failed', 400, ['title is required', 'amount must be positive']);
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message.
   * @param {number} statusCode - HTTP status code (400, 404, 422, etc.).
   * @param {string[]} [errors=[]] - Array of specific error details.
   */
  constructor(message, statusCode, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = 'AppError';
  }
}

/**
 * Wraps an async Express route handler to catch rejected promises.
 * Eliminates repetitive try/catch in every controller method.
 *
 * Usage:
 *   router.get('/expenses', asyncHandler(controller.getAll));
 *
 * @param {Function} fn - Async route handler function.
 * @returns {Function} Express middleware that catches errors.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
