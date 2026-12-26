import { useState } from 'react';
import type { Category } from '@repo/shared-types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@repo/ui/components/alert-dialog';
import { getErrorMessage } from '@/lib/api';
import { removeCategory } from './api';

interface CategoryDeleteDialogProps {
  category: Category;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => Promise<void>;
}

export function CategoryDeleteDialog({
  category,
  open,
  onOpenChange,
  onDeleted,
}: CategoryDeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await removeCategory(category.id);
      onOpenChange(false);
      await onDeleted();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus kategori “{category.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Kategori yang masih digunakan akan diarsipkan. Kategori yang tidak digunakan akan
            dihapus.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
          >
            {isDeleting ? 'Menghapus...' : 'Hapus kategori'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
