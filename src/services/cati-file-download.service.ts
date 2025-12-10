import { CatiFileRepository } from '../repositories/cati-file-download.repository';
import { DownloadFileDto } from '../dto/cati-file-download.dto';
import { ICatiFileResponse } from '../interfaces/cati-file-download.interfaces';

export class CatiFileService {
  private repository = new CatiFileRepository();

  public getFile(dto: DownloadFileDto): ICatiFileResponse {
    const { filename } = dto;

    if (filename.includes("..")) {
      return {
        success: false,
        message: "Invalid filename attempt detected"
      };
    }

    if (!this.repository.fileExists(filename)) {
      return {
        success: false,
        message: `File not found: ${filename}`
      };
    }

    return {
      success: true,
      message: "File located successfully",
      filePath: this.repository.getFilePath(filename)
    };
  }
}
