import { useMemo, useState } from 'react';
import type { Category } from '@repo/shared-types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@repo/ui';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table';
import { Icon, type IconName } from '@repo/ui/components/ui/icon-picker/icon-picker';
import { BanknoteArrowDown, BanknoteArrowUp, Pencil } from 'lucide-react';

import { CategoryFormDrawer } from './category-form-drawer';
import { CategoryStatusSelect } from './category-status-select';
import type { CategoryTypeFilter } from './model';
import { CategoryAction } from './category-action';
import { TypeBadge } from '@repo/ui/components/ui/badges/type-badge';

interface CategoryListProps {
  categories: Category[];
  total: number;
  error: string | null;
  type: CategoryTypeFilter;
  includeArchived: boolean;
  onTypeChange: (value: CategoryTypeFilter) => void;
  onIncludeArchivedChange: (value: boolean) => void;
  onRetry: () => void;
  onSaved: () => Promise<void>;
}

export function CategoryList({
  categories,
  total,
  error,
  type,
  includeArchived,
  onTypeChange,
  onIncludeArchivedChange,
  onRetry,
  onSaved,
}: CategoryListProps) {
  const [search, setSearch] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>();

  const visibleCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    if (!query) return categories;
    return categories.filter((category) =>
      `${category.name} ${category.icon}`.toLocaleLowerCase('id-ID').includes(query),
    );
  }, [categories, search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Keuangan</p>
          <h1 className="text-2xl font-semibold tracking-tight">Kategori</h1>
          <p className="text-sm text-muted-foreground">
            Kelola kategori pemasukan dan pengeluaran.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{total} kategori</Badge>
          <Button
            onClick={() => {
              setOpenDrawer((prev) => !prev);
              setSelectedCategory(undefined);
            }}
          >
            Tambah Kategori
          </Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Daftar kategori</CardTitle>
          <CardDescription>
            Filter berdasarkan jenis transaksi atau tampilkan kategori yang sudah diarsipkan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" aria-label="Filter jenis kategori">
              {(
                [
                  ['all', 'Semua'],
                  ['income', 'Pemasukan'],
                  ['expense', 'Pengeluaran'],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={type === value ? 'default' : 'outline'}
                  aria-pressed={type === value}
                  onClick={() => onTypeChange(value)}
                >
                  {value === 'expense' && <BanknoteArrowDown />}
                  {value === 'income' && <BanknoteArrowUp />}
                  {label}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant={includeArchived ? 'secondary' : 'ghost'}
                aria-pressed={includeArchived}
                onClick={() => onIncludeArchivedChange(!includeArchived)}
              >
                {includeArchived ? 'Menyertakan arsip' : 'Tampilkan arsip'}
              </Button>
            </div>
            <Input
              className="w-full lg:max-w-xs"
              type="search"
              placeholder="Cari kategori..."
              aria-label="Cari kategori"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
              <p className="font-medium">Kategori gagal dimuat</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      {search
                        ? 'Tidak ada kategori yang cocok.'
                        : 'Belum ada kategori untuk filter ini.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        <div className="flex min-w-48 items-center gap-3">
                          <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              backgroundColor: `${category.color}18`,
                              color: category.color,
                            }}
                            aria-hidden="true"
                          >
                            <Icon name={category.icon as IconName} className="size-4" />
                          </span>
                          <span className="font-medium">{category.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <TypeBadge
                          variant={category.type}
                          className="text-primary text-xs font-light"
                        >
                          {category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                        </TypeBadge>
                      </TableCell>
                      <TableCell>
                        <CategoryStatusSelect category={category} onUpdated={onSaved} />
                      </TableCell>
                      <TableCell className="text-right">
                        <CategoryAction
                          category={category}
                          onSaved={onSaved}
                          onEdit={() => {
                            setOpenDrawer((prev) => !prev);
                            setSelectedCategory(category);
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
          {!error && (
            <p className="text-xs text-muted-foreground">
              Menampilkan {visibleCategories.length} dari {total} kategori
            </p>
          )}
        </CardContent>
      </Card>

      {/* DRAWER */}
      <CategoryFormDrawer
        onSaved={onSaved}
        open={openDrawer}
        onOpenChange={setOpenDrawer}
        category={selectedCategory}
      />
    </div>
  );
}
