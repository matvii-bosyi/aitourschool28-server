import express, { Application } from 'express';
import cors from 'cors';
import { config, validateConfig } from './config/env.js';
import { TelegramService } from './services/TelegramService.js';
import { createApiRoutes } from './routes/api.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Creates and configures Express application
 * @returns Configured Express app
 */
export const createApp = (): Application => {
  validateConfig();

  const app = express();

  app.use(cors());
  app.use(express.json());

  const telegramService = new TelegramService(
    config.telegram.botToken,
    config.telegram.adminUsername
  );

  app.use('/api', createApiRoutes(telegramService));

  app.use(errorHandler);
  app.use(notFoundHandler);

  return app;
};

/**
 * Starts the server
 */
export const startServer = (): void => {
  const app = createApp();

  app.listen(config.port, () => {
    console.log(`🚀 Сервер запущено на порту ${config.port}`);
    console.log(`📡 API доступний на http://localhost:${config.port}`);
    console.log(`🤖 Telegram bot активний`);
  });
};
