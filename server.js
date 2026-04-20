import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { TelegramService } from './telegramService.js';
import { validateTelegramId, generateCode } from './utils.js';
import { AppError, ValidationError, TelegramError } from './errors.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const telegramService = new TelegramService(
  process.env.TELEGRAM_BOT_TOKEN,
  process.env.ADMIN_USERNAME
);

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.post(
  '/api/generate-certificate',
  asyncHandler(async (req, res) => {
    const { telegramId } = req.body;

    const validatedId = validateTelegramId(telegramId);
    const code = generateCode();

    const result = await telegramService.sendCertificate(
      { telegramId: validatedId },
      code
    );

    res.json({
      code,
      success: true,
      sentTo: result.sentTo,
      failed: result.failed.length > 0 ? result.failed : undefined
    });
  })
);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      success: false,
    });
  }

  res.status(500).json({
    error: err.message || 'Внутрішня помилка сервера',
    success: false,
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint не знайдено',
    success: false,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущено на порту ${PORT}`);
  console.log(`📡 API доступний на http://localhost:${PORT}`);
  console.log(`🤖 Telegram bot активний`);
});
