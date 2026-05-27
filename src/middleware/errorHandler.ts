import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { ERRORS } from '../constants/messages.js';

/**
 * Async handler wrapper for Express routes
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      success: false,
    });
    return;
  }

  res.status(500).json({
    error: err.message || ERRORS.INTERNAL_SERVER_ERROR,
    success: false,
  });
};

/**
 * 404 handler middleware
 */
export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    error: ERRORS.ENDPOINT_NOT_FOUND,
    success: false,
  });
};

