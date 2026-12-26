import { useState } from 'react';
import type { Transfer } from '@repo/shared-types';
import { buttonVariants } from '@repo/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { EllipsisVertical } from 'lucide-react';
import { TransferDeleteDialog } from './transfer-delete-dialog';

interface TransferActionProps {
  transfer: Transfer;
  onSaved: () => Promise<void>;
  onEdit: () => void;
}

export function TransferAction({ transfer, onSaved, onEdit }: TransferActionProps) {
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
      <TransferDeleteDialog
        transfer={transfer}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onSaved}
      />
    </>
  );
}
