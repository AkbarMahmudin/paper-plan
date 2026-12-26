import { useMemo, useState } from 'react';
import type { Budget, Category } from '@repo/shared-types';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from '@repo/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table';
import { BudgetAction } from './budget-action';
import { BudgetFormDrawer } from './budget-form-drawer';

interface BudgetListProps {
  budgets: Budget[];
  categories: Category[];
  error: string | null;
  categoryId?: string;
  onCategoryChange: (categoryId?: string) => void;
  onRetry: () => void;
  onSaved: () => Promise<void>;
}

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const periodLabels = {
  once: 'Satu kali',
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
} as const;

function periodDescription(budget: Budget) {
  if (budget.periodType === 'once') {
    return `${dateFormatter.format(new Date(`${budget.startDate}T00:00:00Z`))} – ${budget.endDate ? dateFormatter.format(new Date(`${budget.endDate}T00:00:00Z`)) : '—'}`;
  }
  const end = budget.repeatEnd;
  if (!end || end.kind === 'never') return 'Berulang tanpa batas';
  if (end.kind === 'until') return `Sampai ${dateFormatter.format(new Date(`${end.endDate}T00:00:00Z`))}`;
  return `${end.count} periode`;
}

const statusLabels = {
  safe: 'Aman',
  near_limit: 'Mendekati batas',
  exceeded: 'Melebihi batas',
} as const;

export function BudgetList({
  budgets,
  categories,
  error,
  categoryId,
  onCategoryChange,
  onRetry,
  onSaved,
}: BudgetListProps) {
  const [search, setSearch] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget>();
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );
  const visibleBudgets = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    if (!query) return budgets;
    return budgets.filter((budget) =>
      (categoryNames.get(budget.categoryId) ?? '').toLocaleLowerCase('id-ID').includes(query),
    );
  }, [budgets, categoryNames, search]);

  function openCreate() {
    setSelectedBudget(undefined);
    setOpenDrawer(true);
  }

  function openEdit(budget: Budget) {
    setSelectedBudget(budget);
    setOpenDrawer(true);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Perencanaan</p>
          <h1 className="text-2xl font-semibold tracking-tight">Anggaran</h1>
          <p className="text-sm text-muted-foreground">Tetapkan batas pengeluaran dan pantau pemakaiannya.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{budgets.length} anggaran</Badge>
          <Button onClick={openCreate}>Tambah anggaran</Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Daftar anggaran</CardTitle>
          <CardDescription>Pemakaian dihitung dari transaksi pada periode yang sedang berjalan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Select value={categoryId ?? 'all'} onValueChange={(value) => onCategoryChange(value === 'all' ? undefined : value)}>
              <SelectTrigger aria-label="Filter kategori"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua kategori</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              className="w-full sm:max-w-xs"
              type="search"
              placeholder="Cari kategori..."
              aria-label="Cari anggaran"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
              <p className="font-medium">Anggaran gagal dimuat</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>Coba lagi</Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Batas</TableHead>
                  <TableHead>Periode</TableHead>
                  <TableHead>Pemakaian berjalan</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleBudgets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      {search ? 'Tidak ada anggaran yang cocok.' : 'Belum ada anggaran untuk filter ini.'}
                    </TableCell>
                  </TableRow>
                ) : visibleBudgets.map((budget) => {
                  const usage = budget.currentPeriod;
                  const categoryName = categoryNames.get(budget.categoryId) ?? 'Kategori dihapus';
                  return (
                    <TableRow key={budget.id}>
                      <TableCell className="font-medium">{categoryName}</TableCell>
                      <TableCell className="whitespace-nowrap">{money.format(budget.limitAmount)}</TableCell>
                      <TableCell>
                        <p className="font-medium">{periodLabels[budget.periodType]}</p>
                        <p className="text-xs text-muted-foreground">{periodDescription(budget)}</p>
                      </TableCell>
                      <TableCell className="min-w-52">
                        {usage ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span>{money.format(usage.spent)} / {money.format(usage.limit)}</span>
                              <span>{Math.round(usage.percentage)}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(usage.percentage)} aria-valuemin={0} aria-valuemax={100} aria-label={`Pemakaian anggaran ${categoryName}`}>
                              <div
                                className={`h-full rounded-full ${usage.status === 'exceeded' ? 'bg-destructive' : usage.status === 'near_limit' ? 'bg-amber-500' : 'bg-primary'}`}
                                style={{ width: `${Math.min(100, usage.percentage)}%` }}
                              />
                            </div>
                            <p className={`text-xs ${usage.status === 'exceeded' ? 'text-destructive' : 'text-muted-foreground'}`}>
                              {statusLabels[usage.status]} · {usage.remaining >= 0 ? `${money.format(usage.remaining)} tersisa` : `${money.format(Math.abs(usage.remaining))} melebihi batas`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Tidak ada periode aktif</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <BudgetAction
                          budget={budget}
                          categoryName={categoryName}
                          onSaved={onSaved}
                          onEdit={() => openEdit(budget)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <BudgetFormDrawer
        key={selectedBudget ? `${selectedBudget.id}:${selectedBudget.updatedAt}` : 'create'}
        budget={selectedBudget}
        categories={categories}
        open={openDrawer}
        onOpenChange={setOpenDrawer}
        onSaved={onSaved}
      />
    </div>
  );
}
