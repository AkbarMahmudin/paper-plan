import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import {
  CreateTransferBody,
  type CreateTransferBody as TransferFormValues,
  type Source,
  type Transfer,
} from '@repo/shared-types';
import { Button, Input } from '@repo/ui';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@repo/ui/components/drawer';
import { Label } from '@repo/ui/components/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select';
import { createTransfer, updateTransfer } from './api';
import { TransferDatePicker } from './transfer-date-picker';
import { getErrorMessage } from '@/lib/api';

interface TransferFormDrawerProps {
  transfer?: Transfer;
  sources: Source[];
  initialFromSourceId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const initialValues: TransferFormValues = {
  fromSourceId: '',
  toSourceId: '',
  amount: 1,
  date: today(),
  note: '',
};

export function TransferFormDrawer({
  transfer,
  sources,
  initialFromSourceId,
  open,
  onOpenChange,
  onSaved,
}: TransferFormDrawerProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formId = transfer ? `transfer-edit-${transfer.id}` : 'transfer-create-form';
  const defaults: TransferFormValues = transfer
    ? {
        fromSourceId: transfer.fromSourceId,
        toSourceId: transfer.toSourceId,
        amount: transfer.amount,
        date: transfer.date,
        note: transfer.note,
      }
    : {
        ...initialValues,
        fromSourceId: initialFromSourceId ?? sources[0]?.id ?? '',
        toSourceId:
          sources.find((source) => source.id !== (initialFromSourceId ?? sources[0]?.id))?.id ?? '',
      };

  const form = useForm({
    defaultValues: defaults,
    validators: { onChange: CreateTransferBody, onSubmit: CreateTransferBody },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      const body = { ...value, note: value.note?.trim() || null };
      try {
        if (transfer) await updateTransfer(transfer.id, body);
        else await createTransfer(body);
      } catch (cause) {
        setSubmitError(getErrorMessage(cause));
        return;
      }
      onOpenChange(false);
      await onSaved();
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
    form.reset();
    if (!nextOpen) setSubmitError(null);
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} direction="right">
      <DrawerContent className="h-full w-full max-w-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{transfer ? 'Edit transfer' : 'Tambah transfer'}</DrawerTitle>
          <DrawerDescription>
            {transfer
              ? 'Perbarui perpindahan saldo antar sumber dana.'
              : 'Pindahkan saldo dari satu sumber dana ke sumber lainnya.'}
          </DrawerDescription>
        </DrawerHeader>
        <form
          id={formId}
          className="flex flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <div className="flex-1 space-y-5 p-4">
            <form.Field name="fromSourceId">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-from`}>Sumber asal</Label>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger id={`${formId}-from`} aria-invalid={field.state.meta.errors.length > 0}>
                      <SelectValue placeholder="Pilih sumber asal" />
                    </SelectTrigger>
                    <SelectContent>
                      {sources.filter((source) => !source.archivedAt).map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.map((error) => error?.message).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="toSourceId">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-to`}>Sumber tujuan</Label>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger id={`${formId}-to`} aria-invalid={field.state.meta.errors.length > 0}>
                      <SelectValue placeholder="Pilih sumber tujuan" />
                    </SelectTrigger>
                    <SelectContent>
                      {sources.filter((source) => !source.archivedAt).map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.map((error) => error?.message).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="amount">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-amount`}>Jumlah (Rp)</Label>
                  <Input
                    id={`${formId}-amount`}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                    aria-invalid={field.state.meta.errors.length > 0}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.map((error) => error?.message).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="date">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-date`}>Tanggal</Label>
                  <TransferDatePicker
                    id={`${formId}-date`}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.map((error) => error?.message).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="note">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-note`}>Catatan (opsional)</Label>
                  <Input
                    id={`${formId}-note`}
                    maxLength={500}
                    placeholder="Contoh: Pindah ke rekening tabungan"
                    value={field.state.value ?? ''}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={field.state.meta.errors.length > 0}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.map((error) => error?.message).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
            {submitError && (
              <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {submitError}
              </p>
            )}
          </div>
          <DrawerFooter className="border-t">
            <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" form={formId} disabled={!canSubmit || isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : transfer ? 'Simpan perubahan' : 'Simpan transfer'}
                </Button>
              )}
            </form.Subscribe>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Batal
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
