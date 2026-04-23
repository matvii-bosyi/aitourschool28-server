import FileManager from '../utils/FileManager.js';

/**
 * Manages users who interacted with the bot
 */
export class UsersManager extends FileManager {
  constructor() {
    super('users.json');
  }

  getDefaultData() {
    return { users: [] };
  }

  saveUser(username, chatId) {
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

  getUserByChatId(chatId) {
    const data = this.readData();
    return data.users.find(u => u.chatId === chatId);
  }

  getUserByUsername(username) {
    const data = this.readData();
    return data.users.find(u => u.username === username);
  }
}
