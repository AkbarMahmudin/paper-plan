import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import {
  CreateTransactionBody,
  type Category,
  type CreateTransactionBody as TransactionFormValues,
  type Source,
  type Transaction,
  type TransactionPreview,
  type FlowType,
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
import { createTransaction, previewTransaction, updateTransaction } from './api';
import { TransactionDatePicker } from './transaction-date-picker';
import { getErrorMessage } from '@/lib/api';

interface TransactionFormDrawerProps {
  transaction?: Transaction;
  sources: Source[];
  categories: Category[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const initialValues: TransactionFormValues = {
  type: 'expense',
  amount: 1,
  date: today(),
  sourceId: '',
  categoryId: '',
  note: '',
};

const types: { value: FlowType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function TransactionFormDrawer({
  transaction,
  sources,
  categories,
  open,
  onOpenChange,
  onSaved,
}: TransactionFormDrawerProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [preview, setPreview] = useState<TransactionPreview>();
  const [previewKey, setPreviewKey] = useState<string>();
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewPending, setPreviewPending] = useState(false);
  const formId = transaction ? `transaction-edit-${transaction.id}` : 'transaction-create-form';
  const activeSources = sources.filter((source) => !source.archivedAt);
  const defaults: TransactionFormValues = transaction
    ? {
        type: transaction.type,
        amount: transaction.amount,
        date: transaction.date,
        sourceId: transaction.sourceId,
        categoryId: transaction.categoryId,
        note: transaction.note,
      }
    : {
        ...initialValues,
        sourceId: activeSources[0]?.id ?? '',
        categoryId: categories.find((category) => !category.archivedAt && category.type === 'expense')?.id ?? '',
      };

  const form = useForm({
    defaultValues: defaults,
    validators: { onChange: CreateTransactionBody, onSubmit: CreateTransactionBody },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      const body = { ...value, note: value.note?.trim() || null };
      try {
        if (transaction) await updateTransaction(transaction.id, body);
        else await createTransaction(body);
      } catch (cause) {
        setSubmitError(getErrorMessage(cause));
        return;
      }
      onOpenChange(false);
      await onSaved();
    },
  });

  async function handlePreview(value: TransactionFormValues) {
    setPreview(undefined);
    setPreviewKey(JSON.stringify(value));
    setPreviewError(null);
    setPreviewPending(true);
    try {
      const result = await previewTransaction({
        ...value,
        note: value.note?.trim() || null,
        ...(transaction ? { excludeTransactionId: transaction.id } : {}),
      });
      setPreview(result.data);
    } catch (cause) {
      setPreviewError(getErrorMessage(cause));
    } finally {
      setPreviewPending(false);
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
    form.reset();
    setPreview(undefined);
    setPreviewKey(undefined);
    setPreviewError(null);
    if (!nextOpen) setSubmitError(null);
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} direction="right">
      <DrawerContent className="h-full w-full max-w-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{transaction ? 'Edit transaksi' : 'Tambah transaksi'}</DrawerTitle>
          <DrawerDescription>
            {transaction
              ? 'Perbarui jumlah, tanggal, sumber, kategori, atau catatan transaksi.'
              : 'Catat pemasukan atau pengeluaran pada sumber dana.'}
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
            <form.Field name="type">
              {(field) => (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">Jenis transaksi</legend>
                  {transaction ? (
                    <p className="text-sm">{transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {types.map((item) => (
                        <Button
                          key={item.value}
                          type="button"
                          variant={field.state.value === item.value ? 'default' : 'outline'}
                          aria-pressed={field.state.value === item.value}
                          onClick={() => {
                            field.handleChange(item.value);
                            const nextCategory = categories.find(
                              (category) => !category.archivedAt && category.type === item.value,
                            );
                            form.setFieldValue('categoryId', nextCategory?.id ?? '');
                            setPreview(undefined);
                          }}
                        >
                          {item.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </fieldset>
              )}
            </form.Field>
            <form.Field name="sourceId">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-source`}>Sumber dana</Label>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger id={`${formId}-source`} aria-invalid={field.state.meta.errors.length > 0}>
                      <SelectValue placeholder="Pilih sumber dana" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeSources.map((source) => (
                        <SelectItem key={source.id} value={source.id}>{source.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">{field.state.meta.errors.map((error) => error?.message).join(', ')}</p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Subscribe selector={(state) => state.values.type}>
              {(type) => (
                <form.Field name="categoryId">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={`${formId}-category`}>Kategori</Label>
                      <Select value={field.state.value} onValueChange={field.handleChange}>
                        <SelectTrigger id={`${formId}-category`} aria-invalid={field.state.meta.errors.length > 0}>
                          <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories
                            .filter((category) => !category.archivedAt && category.type === type)
                            .map((category) => (
                              <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">{field.state.meta.errors.map((error) => error?.message).join(', ')}</p>
                      )}
                    </div>
                  )}
                </form.Field>
              )}
            </form.Subscribe>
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
                    <p className="text-sm text-destructive">{field.state.meta.errors.map((error) => error?.message).join(', ')}</p>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="date">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-date`}>Tanggal</Label>
                  <TransactionDatePicker
                    id={`${formId}-date`}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">{field.state.meta.errors.map((error) => error?.message).join(', ')}</p>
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
                    value={field.state.value ?? ''}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={field.state.meta.errors.length > 0}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">{field.state.meta.errors.map((error) => error?.message).join(', ')}</p>
                  )}
                </div>
              )}
            </form.Field>
            {submitError && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{submitError}</p>}
            <form.Subscribe selector={(state) => state.values}>
              {(value) => (
                <div className="space-y-3 rounded-lg border p-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={previewPending || !value.sourceId || !value.categoryId || value.amount < 1}
                    onClick={() => void handlePreview(value)}
                  >
                    {previewPending ? 'Memeriksa...' : 'Cek dampak transaksi'}
                  </Button>
                  {previewError && <p role="alert" className="text-sm text-destructive">{previewError}</p>}
                  {preview && previewKey === JSON.stringify(value) && (
                    <div className="space-y-2 text-sm">
                      <p className={preview.availableBalanceAfter < 0 ? 'font-medium text-destructive' : 'text-muted-foreground'}>
                        Saldo tersedia setelah transaksi: {money.format(preview.availableBalanceAfter)}
                      </p>
                      {preview.warnings.map((warning) => (
                        <div key={warning.budgetId} className="rounded-md bg-amber-500/10 p-2 text-amber-800 dark:text-amber-300">
                          Anggaran {warning.category} mencapai {warning.level === 'exceeded' ? 'batas' : '80%'}: {money.format(warning.spent)} dari {money.format(warning.limit)}.
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </form.Subscribe>
          </div>
          <DrawerFooter className="border-t">
            <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" form={formId} disabled={!canSubmit || isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : transaction ? 'Simpan perubahan' : 'Simpan transaksi'}
                </Button>
              )}
            </form.Subscribe>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Batal</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
