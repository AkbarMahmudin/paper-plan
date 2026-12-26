import { useState, type ReactNode } from 'react';
import { useForm } from '@tanstack/react-form';
import {
  CreateCategoryBody,
  type CreateCategoryBody as CategoryFormValues,
  type Category,
  type FlowType,
} from '@repo/shared-types';
import { Badge, Button, Input } from '@repo/ui';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@repo/ui/components/drawer';
import { Label } from '@repo/ui/components/label';
import { Icon, IconPicker, type IconName } from '@repo/ui/components/ui/icon-picker/icon-picker';
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerTrigger,
} from '@repo/ui/components/ui/color-picker/color-picker';
import { createCategory, updateCategory } from './api';
import { getErrorMessage } from '@/lib/api';
import { PlusIcon } from 'lucide-react';

interface CategoryFormDrawerProps {
  category?: Category;
  onSaved: () => Promise<void>;
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
}

const initialValues: CategoryFormValues = {
  name: '',
  type: 'expense',
  icon: 'wallet',
  color: '#64748b',
};

const categoryTypes: { value: FlowType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

const categoryColors = [
  { value: '#ef4444', label: 'Merah' },
  { value: '#f97316', label: 'Oranye' },
  { value: '#eab308', label: 'Kuning' },
  { value: '#22c55e', label: 'Hijau' },
  { value: '#14b8a6', label: 'Teal' },
  { value: '#3b82f6', label: 'Biru' },
  { value: '#8b5cf6', label: 'Ungu' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#64748b', label: 'Slate' },
];

export function CategoryFormDrawer({
  category,
  open,
  onOpenChange,
  onSaved,
}: CategoryFormDrawerProps) {
  // const [open, setOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formId = category ? `category-edit-${category.id}` : 'category-create-form';
  const nameFieldId = `${formId}-name`;
  const colorFieldId = `${formId}-color`;
  const formDefaults = category
    ? {
        name: category.name,
        type: category.type,
        icon: category.icon,
        color: category.color,
      }
    : initialValues;

  const form = useForm({
    defaultValues: formDefaults,
    validators: {
      onChange: CreateCategoryBody,
      onSubmit: CreateCategoryBody,
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      try {
        if (category) {
          await updateCategory(category.id, {
            name: value.name,
            icon: value.icon,
            color: value.color,
          });
        } else {
          await createCategory(value);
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
    if (nextOpen) {
      form.reset();
    } else {
      setSubmitError(null);
      form.reset();
    }
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} direction="right">
      <DrawerContent className="h-full w-full max-w-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{category ? 'Edit kategori' : 'Tambah kategori'}</DrawerTitle>
          <DrawerDescription>
            {category
              ? 'Perbarui nama, ikon, atau warna kategori.'
              : 'Tambahkan kategori pemasukan atau pengeluaran baru.'}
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
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            <form.Field name="name">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={nameFieldId}>Nama kategori</Label>
                  <Input
                    id={nameFieldId}
                    autoFocus
                    maxLength={60}
                    placeholder="Contoh: Belanja bulanan"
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
                  <legend className="text-sm font-medium">Jenis kategori</legend>
                  {category ? (
                    <Badge variant={category.type === 'income' ? 'secondary' : 'outline'}>
                      {category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </Badge>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {categoryTypes.map((categoryType) => (
                        <Button
                          key={categoryType.value}
                          type="button"
                          variant={field.state.value === categoryType.value ? 'default' : 'outline'}
                          aria-pressed={field.state.value === categoryType.value}
                          onClick={() => field.handleChange(categoryType.value)}
                        >
                          {categoryType.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </fieldset>
              )}
            </form.Field>

            <form.Field name="icon">
              {(field) => (
                <div className="space-y-2">
                  <Label>Ikon</Label>
                  <IconPicker
                    value={field.state.value as IconName}
                    onValueChange={(icon) => field.handleChange(icon)}
                    searchPlaceholder="Cari ikon..."
                    triggerPlaceholder="Pilih ikon"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start"
                      aria-label="Pilih ikon kategori"
                    >
                      <Icon name={field.state.value as IconName} />
                      {field.state.value}
                    </Button>
                  </IconPicker>
                </div>
              )}
            </form.Field>

            <form.Field name="color">
              {(field) => (
                <div className="space-y-2">
                  <Label id={`${colorFieldId}-label`} htmlFor={colorFieldId}>
                    Warna kategori
                  </Label>
                  <ColorPicker
                    id={colorFieldId}
                    value={field.state.value}
                    onValueChange={(color) => {
                      if (color) field.handleChange(color);
                    }}
                    format="hex"
                    aria-labelledby={`${colorFieldId}-label`}
                    invalid={field.state.meta.errors.length > 0}
                  >
                    <div className="flex items-center gap-3">
                      <ColorPickerSwatches
                        colors={categoryColors}
                        shape="circle"
                        aria-labelledby={`${colorFieldId}-label`}
                        className="flex-1"
                      />
                      <ColorPickerTrigger size="icon" aria-label="Pilih warna khusus">
                        {categoryColors.some(
                          ({ value }) => value.toLowerCase() === field.state.value.toLowerCase(),
                        ) ? (
                          <PlusIcon aria-hidden="true" />
                        ) : (
                          <ColorPickerSwatch shape="circle" />
                        )}
                      </ColorPickerTrigger>
                      <ColorPickerContent align="end" />
                    </div>
                  </ColorPicker>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ColorPickerSwatch color={field.state.value} shape="circle" />
                    <span className="font-mono">{field.state.value.toUpperCase()}</span>
                  </div>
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
                  {isSubmitting
                    ? 'Menyimpan...'
                    : category
                      ? 'Simpan perubahan'
                      : 'Simpan kategori'}
                </Button>
              )}
            </form.Subscribe>
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                Batal
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
