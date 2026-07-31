/**
 * Send a success response with consistent envelope.
 *
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (200, 201, etc.)
 * @param {string} message - Human-readable success message.
 * @param {*} data - Response payload.
 */
export const successResponse = (res, statusCode, message, data) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send an error response with consistent envelope.
 *
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (400, 404, 422, 500).
 * @param {string} message - Human-readable error message.
 * @param {string[]} [errors=[]] - Array of specific error details.
 */
export const errorResponse = (res, statusCode, message, errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
