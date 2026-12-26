import { useState } from 'react';
import type { Source } from '@repo/shared-types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select';
import { Archive, CheckCheck } from 'lucide-react';
import { updateSource } from './api';
import { getErrorMessage } from '@/lib/api';

interface SourceStatusSelectProps {
  source: Source;
  onUpdated: () => Promise<void>;
}

export function SourceStatusSelect({ source, onUpdated }: SourceStatusSelectProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const value = source.archivedAt ? 'archived' : 'active';

  async function updateStatus(nextValue: string) {
    if (nextValue !== 'active' && nextValue !== 'archived') return;
    setPending(true);
    setError(null);
    try {
      await updateSource(source.id, { archived: nextValue === 'archived' });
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
          aria-label={`Status sumber dana ${source.name}`}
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
      {error && <p role="alert" className="max-w-40 text-xs text-destructive">{error}</p>}
    </div>
  );
}
