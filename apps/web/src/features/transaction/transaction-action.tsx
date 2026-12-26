import { useState } from 'react';
import type { Transaction } from '@repo/shared-types';
import { buttonVariants } from '@repo/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { EllipsisVertical } from 'lucide-react';
import { TransactionDeleteDialog } from './transaction-delete-dialog';

interface TransactionActionProps {
  transaction: Transaction;
  onSaved: () => Promise<void>;
  onEdit: () => void;
}

export function TransactionAction({ transaction, onSaved, onEdit }: TransactionActionProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
          <EllipsisVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={onEdit}>Edit</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setDeleteOpen(true)} className="text-destructive">
              Hapus
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <TransactionDeleteDialog
        transaction={transaction}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onSaved}
      />
    </>
  );
}
