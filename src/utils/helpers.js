import { ValidationError } from './errors.js';
import { ERRORS } from '../constants/messages.js';

/**
 * Validates Telegram ID format
 * @param {string|number} telegramId - Telegram ID to validate
 * @returns {string} Validated Telegram ID as string
 * @throws {ValidationError} If validation fails
 */
export const validateTelegramId = (telegramId) => {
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
 * @returns {string} 6-digit code
 */
export const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Formats date for Ukrainian locale
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date = new Date()) => {
  return date.toLocaleString('uk-UA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
