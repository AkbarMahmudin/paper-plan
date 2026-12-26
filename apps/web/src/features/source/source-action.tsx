import { useState } from 'react';
import type { Source } from '@repo/shared-types';
import { buttonVariants } from '@repo/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { ArrowRightLeft, EllipsisVertical, Pencil, Trash } from 'lucide-react';
import { SourceDeleteDialog } from './source-delete-dialog';

interface SourceActionProps {
  source: Source;
  onSaved: () => Promise<void>;
  onEdit: () => void;
  onTransfer: () => void;
}

export function SourceAction({ source, onSaved, onEdit, onTransfer }: SourceActionProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
          <EllipsisVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={onEdit}>
              <Pencil /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onTransfer} disabled={Boolean(source.archivedAt)}>
              <ArrowRightLeft /> Transfer
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setDeleteOpen(true)}
              className="text-destructive"
              variant="destructive"
            >
              <Trash /> Hapus
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <SourceDeleteDialog
        source={source}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onSaved}
      />
    </>
  );
}
