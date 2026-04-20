import TelegramBot from 'node-telegram-bot-api';
import { RecipientsManager } from './recipientsManager.js';
import { UsersManager } from './usersManager.js';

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
    // Команда /start - зберігаємо користувача
    this.bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      const username = msg.from.username;

      if (username) {
        this.usersManager.saveUser(username, chatId);
      }

      this.bot.sendMessage(
        chatId,
        `Вітаю! Це бот для отримання кодів сертифікатів школи №28.\n\n` +
        `Ваш username: @${username || 'не встановлено'}\n` +
        `Chat ID: ${chatId}\n\n` +
        `Адміністратор може додати вас як отримувача кодів.`
      );
    });

    // Команда /add - тільки для адміна
    this.bot.onText(/\/add @?(\w+)/, async (msg, match) => {
      if (!this.isAdmin(msg.from.username)) {
        return this.bot.sendMessage(msg.chat.id, '❌ Ця команда доступна тільки адміністратору');
      }

      const username = match[1];
      const user = this.usersManager.getUserByUsername(username);

      if (!user) {
        return this.bot.sendMessage(
          msg.chat.id,
          `❌ Користувач @${username} ще не писав боту /start.\n\nПопросіть його написати /start боту.`
        );
      }

      const result = this.recipientsManager.addRecipient(username, user.chatId);
      this.bot.sendMessage(msg.chat.id, result.success ? `✅ ${result.message}` : `❌ ${result.message}`);
    });

    // Команда /remove - тільки для адміна
    this.bot.onText(/\/remove @?(\w+)/, (msg, match) => {
      if (!this.isAdmin(msg.from.username)) {
        return this.bot.sendMessage(msg.chat.id, '❌ Ця команда доступна тільки адміністратору');
      }

      const username = match[1];
      const result = this.recipientsManager.removeRecipient(username);
      this.bot.sendMessage(
        msg.chat.id,
        result.success ? `✅ ${result.message}` : `❌ ${result.message}`
      );
    });

    // Команда /list - тільки для адміна
    this.bot.onText(/\/list/, (msg) => {
      if (!this.isAdmin(msg.from.username)) {
        return this.bot.sendMessage(msg.chat.id, '❌ Ця команда доступна тільки адміністратору');
      }

      const recipients = this.recipientsManager.listRecipients();

      if (recipients.length === 0) {
        return this.bot.sendMessage(msg.chat.id, 'Список отримувачів порожній');
      }

      const list = recipients
        .map((r, i) => `${i + 1}. @${r.username} (ID: ${r.chatId})`)
        .join('\n');

      this.bot.sendMessage(msg.chat.id, `📋 Отримувачі кодів:\n\n${list}`);
    });

    // Команда /help
    this.bot.onText(/\/help/, (msg) => {
      const isAdmin = this.isAdmin(msg.from.username);

      let helpText = `📖 Доступні команди:\n\n`;
      helpText += `/start - Початок роботи з ботом\n`;
      helpText += `/help - Показати це повідомлення\n`;

      if (isAdmin) {
        helpText += `\n👑 Команди адміністратора:\n`;
        helpText += `/add @username - Додати отримувача кодів\n`;
        helpText += `/remove @username - Видалити отримувача\n`;
        helpText += `/list - Показати всіх отримувачів\n`;
      }

      this.bot.sendMessage(msg.chat.id, helpText);
    });
  }

  isAdmin(username) {
    return username === this.adminUsername;
  }

  async sendCertificate(userInfo, code) {
    const recipients = this.recipientsManager.getRecipients();

    const date = new Date().toLocaleString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const message = `🎓 НОВИЙ СЕРТИФІКАТ\n\n` +
      `📋 Код: ${code}\n` +
      `📅 Дата проходження: ${date}\n` +
      `👤 Telegram ID користувача: ${userInfo.telegramId}\n\n` +
      `ℹ️ Користувач завершив віртуальний тур школою №28.\n` +
      `Цей код можна використати для підтвердження проходження туру.`;

    // Якщо немає отримувачів - просто повертаємо успіх
    if (recipients.length === 0) {
      console.log('No recipients configured, code generated:', code);
      return {
        success: true,
        sentTo: 0,
        failed: []
      };
    }

    const errors = [];

    for (const recipient of recipients) {
      try {
        await this.bot.sendMessage(recipient.chatId, message);
      } catch (error) {
        console.error(`Failed to send to @${recipient.username}:`, error.message);
        errors.push(`@${recipient.username}`);
      }
    }

    return {
      success: true,
      sentTo: recipients.length - errors.length,
      failed: errors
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
