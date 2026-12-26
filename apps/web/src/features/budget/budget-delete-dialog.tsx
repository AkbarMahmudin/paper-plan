import { useState } from 'react';
import type { Budget } from '@repo/shared-types';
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
import { removeBudget } from './api';

interface BudgetDeleteDialogProps {
  budget: Budget;
  categoryName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => Promise<void>;
}

export function BudgetDeleteDialog({
  budget,
  categoryName,
  open,
  onOpenChange,
  onDeleted,
}: BudgetDeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    setError(null);
    setPending(true);
    try {
      await removeBudget(budget.id);
      onOpenChange(false);
      await onDeleted();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus anggaran {categoryName}?</AlertDialogTitle>
          <AlertDialogDescription>
            Pengaturan anggaran ini akan dihapus. Riwayat transaksi tetap tersimpan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
          >
            {pending ? 'Menghapus...' : 'Hapus anggaran'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
