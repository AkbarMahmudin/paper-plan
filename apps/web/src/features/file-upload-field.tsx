import { useState } from 'react';
import {
  Button,
  FileUpload,
  FileUploadClear,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadList,
  FileUploadTrigger,
} from '@repo/ui';
import { FileUp, Trash2 } from 'lucide-react';

import { deleteFile, uploadFile, type UploadedFile } from '@/api/file-storage';
import { api, getErrorMessage } from '@/lib/api';

interface FileUploadFieldProps {
  onChange: (files: UploadedFile[]) => void;
}

export function FileUploadField({ onChange }: FileUploadFieldProps) {
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFile>>({});
  const [uploadItems, setUploadItems] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function publishFiles(files: Record<string, UploadedFile>) {
    setUploadedFiles(files);
    onChange(Object.values(files));
  }

  async function uploadFiles(
    files: File[],
    options: {
      onProgress: (file: File, progress: number) => void;
      onSuccess: (file: File) => void;
      onError: (file: File, error: Error) => void;
    },
  ) {
    setUploadError(null);

    await Promise.all(
      files.map(async (file) => {
        try {
          const uploaded = await uploadFile(file, (progress) => options.onProgress(file, progress));
          setUploadedFiles((current) => {
            const next = { ...current, [file.name + file.size]: uploaded };
            onChange(Object.values(next));
            return next;
          });
          options.onSuccess(file);
        } catch (err) {
          const message = getErrorMessage(err);
          options.onError(file, new Error(message));
          setUploadError(message);
        }
      }),
    );
  }

  async function removeUploadedFile(file: File) {
    const key = file.name + file.size;
    const uploaded = uploadedFiles[key];
    if (!uploaded) return;

    try {
      await deleteFile(uploaded.id);
      setUploadedFiles((current) => {
        const next = { ...current };
        delete next[key];
        onChange(Object.values(next));
        return next;
      });
      setUploadError(null);
    } catch (err) {
      setUploadError(getErrorMessage(err));
    }
  }

  async function handleValueChange(files: File[]) {
    setUploadItems(files);
    const current = new Set(files.map((file) => file.name + file.size));
    const removed = Object.entries(uploadedFiles).filter(([key]) => !current.has(key));

    await Promise.all(
      removed.map(async ([key, uploaded]) => {
        try {
          await deleteFile(uploaded.id);
          setUploadedFiles((previous) => {
            const next = { ...previous };
            delete next[key];
            onChange(Object.values(next));
            return next;
          });
          setUploadError(null);
        } catch (err) {
          setUploadError(getErrorMessage(err));
        }
      }),
    );
  }

  return (
    <div className="space-y-4">
      <FileUpload
        accept="image/jpeg,image/png,image/gif,image/webp,image/avif,image/heic,application/pdf"
        maxFiles={1}
        maxSize={10 * 1024 * 1024}
        onUpload={uploadFiles}
        onFileReject={(_, message) => setUploadError(message)}
        value={uploadItems}
        onValueChange={(files) => void handleValueChange(files)}
        className="space-y-3"
      >
        <FileUploadDropzone className="gap-3 p-8 text-center">
          <FileUp className="size-8 text-muted-foreground" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-medium">Seret file ke sini</p>
            <p className="text-xs text-muted-foreground">atau pilih dari perangkat</p>
          </div>
          <FileUploadTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              Pilih file
            </Button>
          </FileUploadTrigger>
        </FileUploadDropzone>

        <FileUploadList>
          {(file) => {
            const uploaded = uploadedFiles[file.name + file.size];
            return (
              <FileUploadItem key={`${file.name}-${file.size}`} value={file} className="gap-3">
                <FileUploadItemPreview />
                <div className="min-w-0 flex-1 space-y-2">
                  <FileUploadItemMetadata />
                  <FileUploadItemProgress />
                </div>
                {uploaded && (
                  <a
                    className="text-sm text-primary underline"
                    href={`${api.defaults.baseURL}/file-storage/${uploaded.id}/preview`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview
                  </a>
                )}
                <FileUploadItemDelete
                  aria-label={`Hapus ${file.name}`}
                  onClick={() => void removeUploadedFile(file)}
                  className="rounded p-2 text-muted-foreground hover:bg-accent hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </FileUploadItemDelete>
              </FileUploadItem>
            );
          }}
        </FileUploadList>
        <FileUploadClear asChild>
          <Button type="button" variant="ghost" size="sm">
            Bersihkan daftar
          </Button>
        </FileUploadClear>
      </FileUpload>
      {uploadError && (
        <p role="alert" className="text-sm text-destructive">
          {uploadError}
        </p>
      )}
    </div>
  );
}
