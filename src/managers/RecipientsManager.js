import FileManager from '../utils/FileManager.js';
import { ERRORS } from '../constants/messages.js';

/**
 * Manages certificate recipients list
 */
export class RecipientsManager extends FileManager {
  constructor() {
    super('recipients.json');
  }

  getDefaultData() {
    return { recipients: [] };
  }

  getRecipients() {
    return this.readData().recipients;
  }

  addRecipient(username, chatId) {
    const data = this.readData();

    const exists = data.recipients.find(r => r.username === username);
    if (exists) {
      return { success: false, message: ERRORS.RECIPIENT_EXISTS };
    }

    data.recipients.push({
      username,
      chatId,
      addedAt: new Date().toISOString()
    });

    this.writeData(data);
    return { success: true, message: `Отримувач @${username} доданий` };
  }

  removeRecipient(username) {
    const data = this.readData();
    const initialLength = data.recipients.length;

    data.recipients = data.recipients.filter(r => r.username !== username);

    if (data.recipients.length === initialLength) {
      return { success: false, message: ERRORS.RECIPIENT_NOT_FOUND };
    }

    this.writeData(data);
    return { success: true, message: `Отримувач @${username} видалений` };
  }

  listRecipients() {
    return this.getRecipients();
  }
}
