import TelegramBot from 'node-telegram-bot-api';
import { RecipientsManager } from '../managers/RecipientsManager.js';
import { UsersManager } from '../managers/UsersManager.js';
import { MESSAGES } from '../constants/messages.js';
import { formatDate } from '../utils/helpers.js';

/**
 * Telegram Bot Service
 * Handles all bot commands and message sending
 */
export class TelegramService {
  constructor(token, adminUsername) {
    if (!token) {
      throw new Error('Telegram Bot Token not provided!');
    }
    this.bot = new TelegramBot(token, { polling: true });
    this.adminUsername = adminUsername;
    this.recipientsManager = new RecipientsManager();
    this.usersManager = new UsersManager();
    this.setupCommands();
  }

  setupCommands() {
    this.bot.onText(/\/start/, (msg) => this.handleStart(msg));
    this.bot.onText(/\/add @?(\w+)/, (msg, match) => this.handleAdd(msg, match));
    this.bot.onText(/\/remove @?(\w+)/, (msg, match) => this.handleRemove(msg, match));
    this.bot.onText(/\/list/, (msg) => this.handleList(msg));
    this.bot.onText(/\/help/, (msg) => this.handleHelp(msg));
  }

  handleStart(msg) {
    const chatId = msg.chat.id;
    const username = msg.from.username;

    if (username) {
      this.usersManager.saveUser(username, chatId);
    }

    this.bot.sendMessage(chatId, MESSAGES.START(username, chatId));
  }

  async handleAdd(msg, match) {
    if (!this.isAdmin(msg.from.username)) {
      return this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
    }

    const username = match[1];
    const user = this.usersManager.getUserByUsername(username);

    if (!user) {
      return this.bot.sendMessage(msg.chat.id, MESSAGES.USER_NOT_STARTED(username));
    }

    const result = this.recipientsManager.addRecipient(username, user.chatId);
    this.bot.sendMessage(
      msg.chat.id,
      result.success ? `✅ ${result.message}` : `❌ ${result.message}`
    );
  }

  handleRemove(msg, match) {
    if (!this.isAdmin(msg.from.username)) {
      return this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
    }

    const username = match[1];
    const result = this.recipientsManager.removeRecipient(username);
    this.bot.sendMessage(
      msg.chat.id,
      result.success ? `✅ ${result.message}` : `❌ ${result.message}`
    );
  }

  handleList(msg) {
    if (!this.isAdmin(msg.from.username)) {
      return this.bot.sendMessage(msg.chat.id, MESSAGES.ADMIN_ONLY);
    }

    const recipients = this.recipientsManager.listRecipients();

    if (recipients.length === 0) {
      return this.bot.sendMessage(msg.chat.id, MESSAGES.EMPTY_RECIPIENTS);
    }

    this.bot.sendMessage(msg.chat.id, MESSAGES.RECIPIENTS_LIST(recipients));
  }

  handleHelp(msg) {
    const isAdmin = this.isAdmin(msg.from.username);
    this.bot.sendMessage(msg.chat.id, MESSAGES.HELP(isAdmin));
  }

  isAdmin(username) {
    return username === this.adminUsername;
  }

  async sendCertificate(code) {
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

    const errors = [];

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

  async checkBotStatus() {
    try {
      const me = await this.bot.getMe();
      return { status: 'ok', bot: me };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }
}
