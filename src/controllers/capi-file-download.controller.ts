import { Request, Response } from 'express';
import { CapiFileService } from '../services/capi-file-download.service';
import { DownloadFileDto } from '../dto/capi-file-download.dto';

export class CapiFileDownloadController {
  private service = new CapiFileService();

  public downloadFile = (req: Request, res: Response) => {
    const dto = new DownloadFileDto();
    dto.filename = req.params.filename;

    const result = this.service.getFile(dto);

    if (!result.success || !result.filePath) {
      return res.status(404).json({
        success: false,
        message: result.message
      });
    }

    res.setHeader("Content-Disposition", `attachment; filename="${dto.filename}"`);
    // res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Type", "application/zip");

    return res.download(result.filePath);
  };
}
