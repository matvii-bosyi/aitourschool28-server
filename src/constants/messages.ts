import type { Recipient } from '../types/index.js';

/**
 * Telegram bot message templates
 */
export const MESSAGES = {
  START: (username: string | undefined, chatId: number): string =>
    `Вітаю! Це бот для отримання кодів сертифікатів школи №28.\n\n` +
    `Ваш username: @${username || "не встановлено"}\n` +
    `Chat ID: ${chatId}\n\n` +
    `Адміністратор може додати вас як отримувача кодів.`,

  ADMIN_ONLY: "❌ Ця команда доступна тільки адміністратору",

  USER_NOT_STARTED: (username: string): string =>
    `❌ Користувач @${username} ще не писав боту /start.\n\nПопросіть його написати /start боту.`,

  EMPTY_RECIPIENTS: "Список отримувачів порожній",

  RECIPIENTS_LIST: (recipients: Recipient[]): string =>
    `📋 Отримувачі кодів:\n\n${recipients.map((r, i) => `${i + 1}. @${r.username} (ID: ${r.chatId})`).join("\n")}`,

  HELP: (isAdmin: boolean): string => {
    let text = `📖 Доступні команди:\n\n`;
    text += `/start - Початок роботи з ботом\n`;
    text += `/help - Показати це повідомлення\n`;

    if (isAdmin) {
      text += `\n👑 Команди адміністратора:\n`;
      text += `/add @username - Додати отримувача кодів\n`;
      text += `/remove @username - Видалити отримувача\n`;
      text += `/list - Показати всіх отримувачів\n`;
    }

    return text;
  },

  NEW_CERTIFICATE: (code: string, date: string): string =>
    `🎓 НОВИЙ СЕРТИФІКАТ\n\n` +
    `📋 Код: ${code}\n` +
    `📅 Дата проходження: ${date}\n` +
    `ℹ️ Користувач завершив віртуальний тур школою №28.\n`,
};

/**
 * API error messages
 */
export const ERRORS = {
  TELEGRAM_ID_REQUIRED: "Telegram ID обов'язковий",
  TELEGRAM_ID_INVALID_TYPE: "Telegram ID має бути рядком або числом",
  TELEGRAM_ID_INVALID_FORMAT: "Telegram ID має містити тільки цифри",
  INTERNAL_SERVER_ERROR: "Внутрішня помилка сервера",
  ENDPOINT_NOT_FOUND: "Endpoint не знайдено",
  RECIPIENT_EXISTS: "Отримувач вже доданий",
  RECIPIENT_NOT_FOUND: "Отримувач не знайдений",
} as const;
