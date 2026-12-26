import { api } from '@/lib/api';

export interface UploadedFile {
  id: string;
  originalName: string;
  contentType: string;
  size: number;
}

export async function uploadFile(
  file: File,
  onProgress: (progress: number) => void,
): Promise<UploadedFile> {
  const form = new FormData();
  form.append('file', file);

  const { data } = await api.post<UploadedFile>('/file-storage', form, {
    onUploadProgress: (event) => {
      if (event.total) onProgress(Math.round((event.loaded * 100) / event.total));
    },
  });
  return data;
}

export async function deleteFile(id: string): Promise<void> {
  await api.delete(`/file-storage/${id}`);
}
