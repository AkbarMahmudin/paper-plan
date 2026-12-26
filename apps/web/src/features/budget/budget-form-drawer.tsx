import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import {
  CreateBudgetBody,
  type Budget,
  type Category,
  type CreateBudgetBody as CreateValues,
  type PeriodType,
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
import { createBudget, updateBudget } from './api';
import { BudgetDatePicker } from './budget-date-picker';
import { getErrorMessage } from '@/lib/api';

interface BudgetFormValues {
  categoryId: string;
  limitAmount: number;
  periodType: PeriodType;
  startDate: string;
  endDate: string;
  repeatKind: 'never' | 'until' | 'count';
  repeatUntil: string;
  repeatCount: number;
}

interface BudgetFormDrawerProps {
  budget?: Budget;
  categories: Category[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const periodTypes: { value: PeriodType; label: string }[] = [
  { value: 'once', label: 'Satu kali' },
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan' },
];

export function BudgetFormDrawer({
  budget,
  categories,
  open,
  onOpenChange,
  onSaved,
}: BudgetFormDrawerProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formId = budget ? `budget-edit-${budget.id}` : 'budget-create-form';
  const eligibleCategories = categories.filter(
    (category) => category.type === 'expense' && !category.archivedAt,
  );
  const defaults: BudgetFormValues = budget
    ? {
        categoryId: budget.categoryId,
        limitAmount: budget.limitAmount,
        periodType: budget.periodType,
        startDate: budget.startDate,
        endDate: budget.endDate ?? today(),
        repeatKind: budget.repeatEnd?.kind ?? 'never',
        repeatUntil: budget.repeatEnd?.kind === 'until' ? budget.repeatEnd.endDate : today(),
        repeatCount: budget.repeatEnd?.kind === 'count' ? budget.repeatEnd.count : 1,
      }
    : {
        categoryId: eligibleCategories[0]?.id ?? '',
        limitAmount: 1,
        periodType: 'monthly',
        startDate: today(),
        endDate: today(),
        repeatKind: 'never',
        repeatUntil: today(),
        repeatCount: 1,
      };

  const form = useForm({
    defaultValues: defaults,
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      const base = {
        categoryId: value.categoryId,
        limitAmount: value.limitAmount,
        startDate: value.startDate,
      };
      const candidate =
        value.periodType === 'once'
          ? { ...base, periodType: 'once' as const, endDate: value.endDate }
          : {
              ...base,
              periodType: value.periodType,
              repeatEnd:
                value.repeatKind === 'never'
                  ? ({ kind: 'never' } as const)
                  : value.repeatKind === 'until'
                    ? ({ kind: 'until', endDate: value.repeatUntil } as const)
                    : ({ kind: 'count', count: value.repeatCount } as const),
            };
      const parsed = CreateBudgetBody.safeParse(candidate);
      if (!parsed.success) {
        setSubmitError(parsed.error.issues.map((issue) => issue.message).join(', '));
        return;
      }

      try {
        if (!budget) {
          await createBudget(parsed.data as CreateValues);
        } else if (parsed.data.periodType === 'once') {
          await updateBudget(budget.id, {
            limitAmount: parsed.data.limitAmount,
            periodType: 'once',
            startDate: parsed.data.startDate,
            endDate: parsed.data.endDate,
          });
        } else {
          await updateBudget(budget.id, {
            limitAmount: parsed.data.limitAmount,
            periodType: parsed.data.periodType,
            startDate: parsed.data.startDate,
            repeatEnd: parsed.data.repeatEnd,
          });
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
    <Drawer open={open} onOpenChange={handleOpenChange} direction="right">
      <DrawerContent className="h-full w-full max-w-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{budget ? 'Edit anggaran' : 'Tambah anggaran'}</DrawerTitle>
          <DrawerDescription>
            Tetapkan batas pengeluaran untuk kategori dan periode tertentu.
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
            <form.Field name="categoryId">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-category`}>Kategori pengeluaran</Label>
                  {budget ? (
                    <p className="rounded-md border px-3 py-2 text-sm">
                      {categories.find((category) => category.id === budget.categoryId)?.name ?? 'Kategori'}
                    </p>
                  ) : (
                    <Select value={field.state.value} onValueChange={field.handleChange}>
                      <SelectTrigger id={`${formId}-category`}>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        {eligibleCategories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}
            </form.Field>
            <form.Field name="limitAmount">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-limit`}>Batas anggaran (Rp)</Label>
                  <Input
                    id={`${formId}-limit`}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="periodType">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-period`}>Periode</Label>
                  <Select value={field.state.value} onValueChange={(value) => field.handleChange(value as PeriodType)}>
                    <SelectTrigger id={`${formId}-period`}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {periodTypes.map((period) => <SelectItem key={period.value} value={period.value}>{period.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </form.Field>
            <form.Field name="startDate">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-start`}>Tanggal mulai</Label>
                  <BudgetDatePicker
                    id={`${formId}-start`}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                </div>
              )}
            </form.Field>
            <form.Subscribe selector={(state) => state.values.periodType}>
              {(periodType) => periodType === 'once' ? (
                <form.Field name="endDate">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={`${formId}-end`}>Tanggal selesai</Label>
                      <BudgetDatePicker
                        id={`${formId}-end`}
                        value={field.state.value}
                        onChange={field.handleChange}
                      />
                    </div>
                  )}
                </form.Field>
              ) : (
                <form.Field name="repeatKind">
                  {(field) => (
                    <div className="space-y-3">
                      <Label htmlFor={`${formId}-repeat`}>Pengulangan berakhir</Label>
                      <Select value={field.state.value} onValueChange={(value) => field.handleChange(value as BudgetFormValues['repeatKind'])}>
                        <SelectTrigger id={`${formId}-repeat`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="never">Tidak pernah</SelectItem>
                          <SelectItem value="until">Pada tanggal</SelectItem>
                          <SelectItem value="count">Setelah beberapa periode</SelectItem>
                        </SelectContent>
                      </Select>
                      {field.state.value === 'until' && (
                        <form.Field name="repeatUntil">
                          {(endField) => (
                            <div className="space-y-2">
                              <Label htmlFor={`${formId}-repeat-until`}>Tanggal akhir pengulangan</Label>
                              <BudgetDatePicker
                                id={`${formId}-repeat-until`}
                                value={endField.state.value}
                                onChange={endField.handleChange}
                              />
                            </div>
                          )}
                        </form.Field>
                      )}
                      {field.state.value === 'count' && (
                        <form.Field name="repeatCount">
                          {(countField) => (
                            <div className="space-y-2">
                              <Label htmlFor={`${formId}-repeat-count`}>Jumlah periode</Label>
                              <Input id={`${formId}-repeat-count`} type="number" min={1} step={1} value={countField.state.value} onChange={(event) => countField.handleChange(Number(event.target.value))} />
                            </div>
                          )}
                        </form.Field>
                      )}
                    </div>
                  )}
                </form.Field>
              )}
            </form.Subscribe>
            {submitError && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{submitError}</p>}
          </div>
          <DrawerFooter className="border-t">
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" form={formId} disabled={isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : budget ? 'Simpan perubahan' : 'Simpan anggaran'}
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
