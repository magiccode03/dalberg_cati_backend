import * as fs from 'fs';
import * as path from 'path';

export class CatiFileRepository {
  // private baseDir = path.join(process.cwd(), 'downloads', 'cati');
  private readonly DOWNLOAD_DIR = path.join(process.cwd(), 'downloads', 'cati');

  public getFilePath(filename: string): string {
    return path.join(this.DOWNLOAD_DIR, filename);
  }

  public fileExists(filename: string): boolean {
    return fs.existsSync(this.getFilePath(filename));
  }
}
