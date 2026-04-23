import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Base class for JSON file management
 */
class FileManager {
  constructor(filename) {
    this.filePath = path.join(__dirname, '../../data', filename);
    this.ensureDataDirectory();
    this.ensureFileExists();
  }

  ensureDataDirectory() {
    const dataDir = path.dirname(this.filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  ensureFileExists() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(this.getDefaultData(), null, 2));
    }
  }

  getDefaultData() {
    throw new Error('getDefaultData must be implemented by subclass');
  }

  readData() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return this.getDefaultData();
    }
  }

  writeData(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }
}

export default FileManager;
