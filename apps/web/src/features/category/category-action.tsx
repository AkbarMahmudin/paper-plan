import { useState } from 'react';
import type { Category } from '@repo/shared-types';
import { buttonVariants } from '@repo/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { EllipsisVertical, Pencil, Trash } from 'lucide-react';
import { CategoryDeleteDialog } from './category-delete-dialog';

interface CategoryActionProps {
  category: Category;
  onSaved: () => Promise<void>;
  onEdit: () => void;
}

export function CategoryAction({ category, onSaved, onEdit }: CategoryActionProps) {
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
            <DropdownMenuItem onSelect={() => setDeleteOpen(true)} variant="destructive">
              <Trash />
              Hapus
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <CategoryDeleteDialog
        category={category}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onSaved}
      />
    </>
  );
}
