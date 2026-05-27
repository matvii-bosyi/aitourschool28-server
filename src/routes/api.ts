import express, { Router } from 'express';
import { validateTelegramId, generateCode } from '../utils/helpers.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import type { TelegramService } from '../services/TelegramService.js';
import type { ApiResponse, HealthResponse } from '../types/index.js';

/**
 * Creates API routes
 * @param telegramService - Telegram service instance
 * @returns Express router
 */
export const createApiRoutes = (telegramService: TelegramService): Router => {
  const router = express.Router();

  router.post(
    '/generate-certificate',
    asyncHandler(async (req, res) => {
      const { telegramId } = req.body;

      validateTelegramId(telegramId);
      const code = generateCode();

      const result = await telegramService.sendCertificate(code);

      const response: ApiResponse = {
        code,
        success: true,
        sentTo: result.sentTo,
        failed: result.failed.length > 0 ? result.failed : undefined
      };

      res.json(response);
    })
  );

  router.get('/health', (_req, res) => {
    const response: HealthResponse = {
      status: 'ok',
      timestamp: new Date().toISOString()
    };
    res.json(response);
  });

  return router;
};
