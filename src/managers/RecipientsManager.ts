import FileManager from '../utils/FileManager.js';
import type { Recipient, OperationResult } from '../types/index.js';
import { ERRORS } from '../constants/messages.js';

interface RecipientsData {
  recipients: Recipient[];
}

/**
 * Manages certificate recipients list
 */
export class RecipientsManager extends FileManager<RecipientsData> {
  constructor() {
    super('recipients.json');
  }

  protected getDefaultData(): RecipientsData {
    return { recipients: [] };
  }

  getRecipients(): Recipient[] {
    return this.readData().recipients;
  }

  addRecipient(username: string, chatId: number): OperationResult {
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

  removeRecipient(username: string): OperationResult {
    const data = this.readData();
    const initialLength = data.recipients.length;

    data.recipients = data.recipients.filter(r => r.username !== username);

    if (data.recipients.length === initialLength) {
      return { success: false, message: ERRORS.RECIPIENT_NOT_FOUND };
    }

    this.writeData(data);
    return { success: true, message: `Отримувач @${username} видалений` };
  }

  listRecipients(): Recipient[] {
    return this.getRecipients();
  }
}
