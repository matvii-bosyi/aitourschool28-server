import TelegramBot from 'node-telegram-bot-api';
import { RecipientsManager } from '../managers/RecipientsManager.js';
import { UsersManager } from '../managers/UsersManager.js';
import { MESSAGES } from '../constants/messages.js';
import { formatDate } from '../utils/helpers.js';
import type { CertificateSendResult, BotStatus } from '../types/index.js';

/**
 * Telegram Bot Service
 * Handles all bot commands and message sending
 */
export class TelegramService {
  private bot: TelegramBot;
  private adminUsername: string;
  private recipientsManager: RecipientsManager;
  private usersManager: UsersManager;

  constructor(token: string, adminUsername: string) {
    if (!token) {
      throw new Error('Telegram Bot Token not provided!');
    }
    this.bot = new TelegramBot(token, { polling: true });
    this.adminUsername = adminUsername;
    this.recipientsManager = new RecipientsManager();
    this.usersManager = new UsersManager();
    this.setupCommands();
  }

  private setupCommands(): void {
    this.bot.onText(/\/start/, (msg) => this.handleStart(msg));
    this.bot.onText(/\/add @?(\w+)/, (msg, match) => this.handleAdd(msg, match));
    this.bot.onText(/\/remove @?(\w+)/, (msg, match) => this.handleRemove(msg, match));
    this.bot.onText(/\/list/, (msg) => this.handleList(msg));
    this.bot.onText(/\/help/, (msg) => this.handleHelp(msg));
  }

  private handleStart(msg: TelegramBot.Message): void {
    const chatId = msg.chat.id;
    const username = msg.from?.username;

    if (username) {
      this.usersManager.saveUser(username, chatId);
    }

    this.bot.sendMessage(chatId, MESSAGES.START(username, chatId));
  }

  private async handleAdd(msg: TelegramBot.Message, match: RegExpExecArray | null): Promise<void> {
    if (!this.isAdmin(msg.from?.username)) {
      await this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
      return;
    }

    const username = match?.[1];
    if (!username) return;

    const user = this.usersManager.getUserByUsername(username);

    if (!user) {
      await this.bot.sendMessage(msg.chat.id, MESSAGES.USER_NOT_STARTED(username));
      return;
    }

    const result = this.recipientsManager.addRecipient(username, user.chatId);
    await this.bot.sendMessage(
      msg.chat.id,
      result.success ? `✅ ${result.message}` : `❌ ${result.message}`
    );
  }

  private async handleRemove(msg: TelegramBot.Message, match: RegExpExecArray | null): Promise<void> {
    if (!this.isAdmin(msg.from?.username)) {
      await this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
      return;
    }

    const username = match?.[1];
    if (!username) return;

    const result = this.recipientsManager.removeRecipient(username);
    await this.bot.sendMessage(
      msg.chat.id,
      result.success ? `✅ ${result.message}` : `❌ ${result.message}`
    );
  }

  private async handleList(msg: TelegramBot.Message): Promise<void> {
    if (!this.isAdmin(msg.from?.username)) {
      await this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
      return;
    }

    const recipients = this.recipientsManager.listRecipients();

    if (recipients.length === 0) {
      await this.bot.sendMessage(msg.chat.id, MESSAGES.EMPTY_RECIPIENTS);
      return;
    }

    await this.bot.sendMessage(msg.chat.id, MESSAGES.RECIPIENTS_LIST(recipients));
  }

  private async handleHelp(msg: TelegramBot.Message): Promise<void> {
    const isAdmin = this.isAdmin(msg.from?.username);
    await this.bot.sendMessage(msg.chat.id, MESSAGES.HELP(isAdmin));
  }

  private isAdmin(username?: string): boolean {
    return username === this.adminUsername;
  }

  async sendCertificate(code: string): Promise<CertificateSendResult> {
    const recipients = this.recipientsManager.getRecipients();
    const date = formatDate();
    const message = MESSAGES.NEW_CERTIFICATE(code, date);

    if (recipients.length === 0) {
      return {
        success: true,
        sentTo: 0,
        failed: [],
      };
    }

    const errors: string[] = [];

    for (const recipient of recipients) {
      try {
        await this.bot.sendMessage(recipient.chatId, message);
      } catch (error) {
        errors.push(`@${recipient.username}`);
      }
    }

    return {
      success: true,
      sentTo: recipients.length - errors.length,
      failed: errors,
    };
  }

  async checkBotStatus(): Promise<BotStatus> {
    try {
      const me = await this.bot.getMe();
      return { status: 'ok', bot: me };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}
