import { AppError } from '../utils/errors.js';
import { ERRORS } from '../constants/messages.js';

/**
 * Async handler wrapper for Express routes
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      success: false,
    });
  }

  res.status(500).json({
    error: err.message || ERRORS.INTERNAL_SERVER_ERROR,
    success: false,
  });
};

/**
 * 404 handler middleware
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: ERRORS.ENDPOINT_NOT_FOUND,
    success: false,
  });
};
