import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';

export interface UploadMetadata {
  id: string;
  originalName: string;
  contentType: string;
  size: number;
}

@Injectable()
export class FileStorageService {
  constructor(@InjectDisk() private readonly disk: StorageDisk) {}

  upload(file: StoredUpload): UploadMetadata {
    const id = file.key.slice(0, 36);
    return { id, originalName: file.originalname, contentType: file.contentType, size: file.size };
  }

  async getKey(id: string): Promise<string> {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new NotFoundException('File not found');
    const page = await this.disk.list({ prefix: id, limit: 10 });
    const entry = page.entries.find(
      (candidate) =>
        /^[0-9a-f-]{36}(?:\.[a-zA-Z0-9]{1,16})?$/.test(candidate.key) &&
        candidate.key.startsWith(id),
    );
    if (!entry) throw new NotFoundException('File not found');
    return entry.key;
  }

  async delete(id: string): Promise<void> {
    await this.disk.delete(await this.getKey(id));
  }
}
