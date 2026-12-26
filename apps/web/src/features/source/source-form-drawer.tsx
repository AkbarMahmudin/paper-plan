import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import {
  CreateSourceBody,
  type CreateSourceBody as SourceFormValues,
  type Source,
  type SourceType,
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
import { createSource, updateSource } from './api';
import { getErrorMessage } from '@/lib/api';
import { useIsMobile } from '@repo/ui/hooks/use-mobile';

interface SourceFormDrawerProps {
  source?: Source;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}

const initialValues: SourceFormValues = { name: '', type: 'cash', initialBalance: 0 };
const sourceTypes: { value: SourceType; label: string }[] = [
  { value: 'cash', label: 'Tunai' },
  { value: 'bank', label: 'Bank' },
  { value: 'ewallet', label: 'Dompet digital' },
  { value: 'other', label: 'Lainnya' },
];

export function SourceFormDrawer({ source, open, onOpenChange, onSaved }: SourceFormDrawerProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formId = source ? `source-edit-${source.id}` : 'source-create-form';
  const nameFieldId = `${formId}-name`;
  const balanceFieldId = `${formId}-balance`;
  const defaults = source
    ? { name: source.name, type: source.type, initialBalance: source.initialBalance }
    : initialValues;
  const isMobile = useIsMobile();

  const form = useForm({
    defaultValues: defaults,
    validators: { onChange: CreateSourceBody, onSubmit: CreateSourceBody },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      try {
        if (source) {
          await updateSource(source.id, { name: value.name, type: value.type });
        } else {
          await createSource(value);
        }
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
    <Drawer open={open} onOpenChange={handleOpenChange} direction={isMobile ? 'bottom' : 'right'}>
      <DrawerContent className="h-full w-full max-w-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{source ? 'Edit sumber dana' : 'Tambah sumber dana'}</DrawerTitle>
          <DrawerDescription>
            {source
              ? 'Perbarui nama dan jenis sumber dana.'
              : 'Tambahkan rekening, dompet, atau sumber dana lainnya.'}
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
            <form.Field name="name">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={nameFieldId}>Nama sumber dana</Label>
                  <Input
                    id={nameFieldId}
                    autoFocus
                    maxLength={60}
                    placeholder="Contoh: Rekening utama"
                    value={field.state.value}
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
            <form.Field name="type">
              {(field) => (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">Jenis sumber dana</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {sourceTypes.map((item) => (
                      <Button
                        key={item.value}
                        type="button"
                        variant={field.state.value === item.value ? 'default' : 'outline'}
                        aria-pressed={field.state.value === item.value}
                        onClick={() => field.handleChange(item.value)}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              )}
            </form.Field>
            {!source && (
              <form.Field name="initialBalance">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={balanceFieldId}>Saldo awal (Rp)</Label>
                    <Input
                      id={balanceFieldId}
                      type="number"
                      min={0}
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
            )}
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
                  {isSubmitting
                    ? 'Menyimpan...'
                    : source
                      ? 'Simpan perubahan'
                      : 'Simpan sumber dana'}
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
