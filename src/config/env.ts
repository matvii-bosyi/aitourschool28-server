import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  telegram: {
    botToken: string;
    adminUsername: string;
  };
  nodeEnv: string;
}

/**
 * Environment configuration
 * Validates and exports all required environment variables
 */
export const config: Config = {
  port: parseInt(process.env.PORT || '3001', 10),
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    adminUsername: process.env.ADMIN_USERNAME || '',
  },
  nodeEnv: process.env.NODE_ENV || 'development',
};

/**
 * Validates that all required environment variables are set
 * @throws {Error} If required variables are missing
 */
export const validateConfig = (): void => {
  const required = ['TELEGRAM_BOT_TOKEN', 'ADMIN_USERNAME'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};
