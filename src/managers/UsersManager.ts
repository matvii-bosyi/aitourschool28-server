import FileManager from '../utils/FileManager.js';
import type { User } from '../types/index.js';

interface UsersData {
  users: User[];
}

/**
 * Manages users who interacted with the bot
 */
export class UsersManager extends FileManager<UsersData> {
  constructor() {
    super('users.json');
  }

  protected getDefaultData(): UsersData {
    return { users: [] };
  }

  saveUser(username: string, chatId: number): void {
    const data = this.readData();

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

    this.writeData(data);
  }

  getUserByChatId(chatId: number): User | undefined {
    const data = this.readData();
    return data.users.find(u => u.chatId === chatId);
  }

  getUserByUsername(username: string): User | undefined {
    const data = this.readData();
    return data.users.find(u => u.username === username);
  }
}
