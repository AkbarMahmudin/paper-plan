import { Module } from '@nestjs/common';
import { FileStorageService } from './file-storage.service.js';
import { FileStorageController } from './file-storage.controller.js';
import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, StorageModule } from '@nestjs/storage';
import { resolve } from 'node:path';

const storageModule = StorageModule.forRootAsync({
  isGlobal: true,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const driver = config.get<'local' | 's3'>('FILE_STORAGE_DRIVER', 'local');
    const disks = {
      local: new LocalDisk({
        root: resolve(process.cwd(), config.get('FILE_STORAGE_LOCAL_DIR', 'var/uploads')),
      }),
      ...(driver === 's3'
        ? {
            s3: new S3Disk({
              bucket: config.getOrThrow<string>('FILE_STORAGE_S3_BUCKET'),
              region: config.get('FILE_STORAGE_S3_REGION', 'us-east-1'),
              endpoint: config.get<string>('FILE_STORAGE_S3_ENDPOINT') || undefined,
              forcePathStyle: config.get('FILE_STORAGE_S3_FORCE_PATH_STYLE', 'false') === 'true',
              credentials: {
                accessKeyId: config.getOrThrow<string>('FILE_STORAGE_S3_ACCESS_KEY_ID'),
                secretAccessKey: config.getOrThrow<string>('FILE_STORAGE_S3_SECRET_ACCESS_KEY'),
              },
              prefix: config.get('FILE_STORAGE_S3_PREFIX', ''),
            }),
          }
        : {}),
    };
    return { default: driver, disks };
  },
});

@Module({
  controllers: [FileStorageController],
  imports: [storageModule],
  providers: [FileStorageService],
})
export class FileStorageModule {}
