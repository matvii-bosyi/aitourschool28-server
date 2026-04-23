import { ValidationError } from './errors.js';
import { ERRORS } from '../constants/messages.js';

/**
 * Validates Telegram ID format
 * @param telegramId - Telegram ID to validate
 * @returns Validated Telegram ID as string
 * @throws {ValidationError} If validation fails
 */
export const validateTelegramId = (telegramId: string | number | undefined): string => {
  if (!telegramId) {
    throw new ValidationError(ERRORS.TELEGRAM_ID_REQUIRED);
  }

  if (typeof telegramId !== 'string' && typeof telegramId !== 'number') {
    throw new ValidationError(ERRORS.TELEGRAM_ID_INVALID_TYPE);
  }

  const id = String(telegramId);
  if (!/^\d+$/.test(id)) {
    throw new ValidationError(ERRORS.TELEGRAM_ID_INVALID_FORMAT);
  }

  return id;
};

/**
 * Generates a random 6-digit certificate code
 * @returns 6-digit code
 */
export const generateCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Formats date for Ukrainian locale
 * @param date - Date to format
 * @returns Formatted date string
 */
export const formatDate = (date: Date = new Date()): string => {
  return date.toLocaleString('uk-UA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
