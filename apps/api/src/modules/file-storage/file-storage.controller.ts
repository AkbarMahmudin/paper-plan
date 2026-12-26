import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  InjectDisk,
  StorageDisk,
  serveFile,
  uploadToDisk,
  type StoredUpload,
} from '@nestjs/storage';
import { FileStorageService } from './file-storage.service.js';

interface HttpRequest {
  headers: Record<string, string | string[] | undefined>;
  method: string;
  url: string;
}

interface HttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  once(event: string, listener: () => void): this;
}

@Controller('file-storage')
export class FileStorageController {
  constructor(
    private readonly fileStorageService: FileStorageService,
    @InjectDisk() private readonly disk: StorageDisk,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadToDisk({
        key: (file) => `${crypto.randomUUID()}${file.extension}`,
        contentTypes: [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'image/avif',
          'image/heic',
          'application/pdf',
        ],
      }),
      limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    }),
  )
  upload(@UploadedFile() file: StoredUpload | undefined) {
    if (!file) throw new BadRequestException('Attach a file using the "file" field');
    return this.fileStorageService.upload(file);
  }

  @Get(':id/preview')
  async preview(
    @Param('id') id: string,
    @Req() request: HttpRequest,
    @Res({ passthrough: true }) response: HttpResponse,
  ) {
    const key = await this.fileStorageService.getKey(id);
    return serveFile(this.disk, key, { req: request, res: response, disposition: 'inline' });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string): Promise<void> {
    return this.fileStorageService.delete(id);
  }
}
