/**
 * Custom error classes for application
 */
export class AppError extends Error {
  constructor(statusCode, message, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(400, message);
  }
}

export class TelegramError extends AppError {
  constructor(message) {
    super(500, message);
  }
}
