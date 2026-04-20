import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENTS_FILE = path.join(__dirname, 'recipients.json');

export class RecipientsManager {
  constructor() {
    this.ensureFileExists();
  }

  ensureFileExists() {
    if (!fs.existsSync(RECIPIENTS_FILE)) {
      fs.writeFileSync(RECIPIENTS_FILE, JSON.stringify({ recipients: [] }, null, 2));
    }
  }

  getRecipients() {
    const data = fs.readFileSync(RECIPIENTS_FILE, 'utf-8');
    return JSON.parse(data).recipients;
  }

  addRecipient(username, chatId) {
    const data = JSON.parse(fs.readFileSync(RECIPIENTS_FILE, 'utf-8'));

    const exists = data.recipients.find(r => r.username === username);
    if (exists) {
      return { success: false, message: 'Отримувач вже доданий' };
    }

    data.recipients.push({
      username,
      chatId,
      addedAt: new Date().toISOString()
    });

    fs.writeFileSync(RECIPIENTS_FILE, JSON.stringify(data, null, 2));
    return { success: true, message: `Отримувач @${username} доданий` };
  }

  removeRecipient(username) {
    const data = JSON.parse(fs.readFileSync(RECIPIENTS_FILE, 'utf-8'));
    const initialLength = data.recipients.length;

    data.recipients = data.recipients.filter(r => r.username !== username);

    if (data.recipients.length === initialLength) {
      return { success: false, message: 'Отримувач не знайдений' };
    }

    fs.writeFileSync(RECIPIENTS_FILE, JSON.stringify(data, null, 2));
    return { success: true, message: `Отримувач @${username} видалений` };
  }

  listRecipients() {
    return this.getRecipients();
  }
}
