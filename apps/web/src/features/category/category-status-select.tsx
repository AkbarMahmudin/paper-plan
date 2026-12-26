import { useState } from 'react';
import type { Category } from '@repo/shared-types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select';

import { updateCategory } from './api';
import { getErrorMessage } from '@/lib/api';
import { Archive, CheckCheck } from 'lucide-react';

interface CategoryStatusSelectProps {
  category: Category;
  onUpdated: () => Promise<void>;
}

export function CategoryStatusSelect({ category, onUpdated }: CategoryStatusSelectProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const value = category.archivedAt ? 'archived' : 'active';

  async function updateStatus(nextValue: string) {
    if (nextValue !== 'active' && nextValue !== 'archived') return;

    setPending(true);
    setError(null);
    try {
      await updateCategory(category.id, { archived: nextValue === 'archived' });
      await onUpdated();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-1">
      <Select value={value} onValueChange={(nextValue) => void updateStatus(nextValue)}>
        <SelectTrigger
          size="sm"
          aria-label={`Status kategori ${category.name}`}
          disabled={pending}
          className="text-xs"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="active" className="text-xs">
            <CheckCheck className="size-4" /> Aktif
          </SelectItem>
          <SelectItem value="archived" className="text-xs">
            <Archive className="size-4" /> Arsipkan
          </SelectItem>
        </SelectContent>
      </Select>
      {error && (
        <p role="alert" className="max-w-40 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
