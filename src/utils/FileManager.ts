import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Base class for JSON file management
 */
abstract class FileManager<T> {
  protected filePath: string;

  constructor(filename: string) {
    this.filePath = path.join(__dirname, '../../data', filename);
    this.ensureDataDirectory();
    this.ensureFileExists();
  }

  protected ensureDataDirectory(): void {
    const dataDir = path.dirname(this.filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  protected ensureFileExists(): void {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(this.getDefaultData(), null, 2));
    }
  }

  protected abstract getDefaultData(): T;

  protected readData(): T {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return this.getDefaultData();
    }
  }

  protected writeData(data: T): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }
}

export default FileManager;
