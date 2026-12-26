import { useState } from 'react';
import type { Budget } from '@repo/shared-types';
import { buttonVariants } from '@repo/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { EllipsisVertical } from 'lucide-react';
import { BudgetDeleteDialog } from './budget-delete-dialog';

interface BudgetActionProps {
  budget: Budget;
  categoryName: string;
  onSaved: () => Promise<void>;
  onEdit: () => void;
}

export function BudgetAction({ budget, categoryName, onSaved, onEdit }: BudgetActionProps) {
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
      <BudgetDeleteDialog
        budget={budget}
        categoryName={categoryName}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onSaved}
      />
    </>
  );
}
