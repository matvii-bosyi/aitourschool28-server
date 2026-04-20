import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const USERS_FILE = path.join(__dirname, 'users.json');

export class UsersManager {
  constructor() {
    this.ensureFileExists();
  }

  ensureFileExists() {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2));
    }
  }

  saveUser(username, chatId) {
    const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));

    const existingIndex = data.users.findIndex(u => u.username === username);

    if (existingIndex >= 0) {
      data.users[existingIndex] = {
        username,
        chatId,
        lastSeen: new Date().toISOString()
      };
    } else {
      data.users.push({
        username,
        chatId,
        lastSeen: new Date().toISOString()
      });
    }

    fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
  }

  getUserByChatId(chatId) {
    const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    return data.users.find(u => u.chatId === chatId);
  }

  getUserByUsername(username) {
    const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    return data.users.find(u => u.username === username);
  }
}
