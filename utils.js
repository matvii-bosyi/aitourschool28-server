export const validateTelegramId = (telegramId) => {
  if (!telegramId) {
    throw new Error("Telegram ID обов'язковий");
  }

  if (typeof telegramId !== 'string' && typeof telegramId !== 'number') {
    throw new Error("Telegram ID має бути рядком або числом");
  }

  const id = String(telegramId);
  if (!/^\d+$/.test(id)) {
    throw new Error("Telegram ID має містити тільки цифри");
  }

  return id;
};

export const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
