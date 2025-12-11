import * as fs from 'fs';
import * as path from 'path';

export class CapiFileRepository {
  // private baseDir = path.join(process.cwd(), 'downloads', 'capi');
  private readonly DOWNLOAD_DIR = path.join(process.cwd(), 'downloads', 'capi');

  public getFilePath(filename: string): string {
    return path.join(this.DOWNLOAD_DIR, filename);
  }

  public fileExists(filename: string): boolean {
    return fs.existsSync(this.getFilePath(filename));
  }
}
