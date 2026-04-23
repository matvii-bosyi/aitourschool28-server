import express from 'express';
import { validateTelegramId, generateCode } from '../utils/helpers.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Creates API routes
 * @param {TelegramService} telegramService - Telegram service instance
 * @returns {express.Router} Express router
 */
export const createApiRoutes = (telegramService) => {
  const router = express.Router();

  router.post(
    '/generate-certificate',
    asyncHandler(async (req, res) => {
      const { telegramId } = req.body;

      validateTelegramId(telegramId);
      const code = generateCode();

      const result = await telegramService.sendCertificate(code);

      res.json({
        code,
        success: true,
        sentTo: result.sentTo,
        failed: result.failed.length > 0 ? result.failed : undefined
      });
    })
  );

  router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return router;
};
