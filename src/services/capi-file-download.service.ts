import { CapiFileRepository } from '../repositories/capi-file-download.repository';
import { DownloadFileDto } from '../dto/capi-file-download.dto';
import { ICapiFileResponse } from '../interfaces/capi-file-download.interfaces';

export class CapiFileService {
  private repository = new CapiFileRepository();

  public getFile(dto: DownloadFileDto): ICapiFileResponse {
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
