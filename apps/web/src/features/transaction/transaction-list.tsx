import { useMemo, useState } from 'react';
import type { Category, Source, Transaction } from '@repo/shared-types';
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
import { Calendar } from '@repo/ui/components/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover';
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
import { CalendarDays } from 'lucide-react';
import { TransactionAction } from './transaction-action';
import { TransactionFormDrawer } from './transaction-form-drawer';
import type { TransactionSearch } from './model';
import { TypeBadge } from '@repo/ui/components/ui/badges/type-badge';

interface TransactionListProps {
  transactions: Transaction[];
  sources: Source[];
  categories: Category[];
  total: number;
  error: string | null;
  search: TransactionSearch;
  onSearchChange: (search: Partial<TransactionSearch>) => void;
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
const rangeDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

type CalendarRange = { from: Date; to?: Date };

function parseDate(value?: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function serializeDate(date?: Date) {
  if (!date) return undefined;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDateRange(from?: string, to?: string) {
  if (from && to) {
    return `${rangeDateFormatter.format(parseDate(from)!)} – ${rangeDateFormatter.format(parseDate(to)!)}`;
  }
  if (from) return `Dari ${rangeDateFormatter.format(parseDate(from)!)}`;
  if (to) return `Sampai ${rangeDateFormatter.format(parseDate(to)!)}`;
  return 'Pilih rentang tanggal';
}

export function TransactionList({
  transactions,
  sources,
  categories,
  total,
  error,
  search,
  onSearchChange,
  onRetry,
  onSaved,
}: TransactionListProps) {
  const [textSearch, setTextSearch] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [draftDateRange, setDraftDateRange] = useState<CalendarRange | undefined>();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction>();
  const sourceNames = useMemo(
    () => new Map(sources.map((source) => [source.id, source.name])),
    [sources],
  );
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );
  const visibleTransactions = useMemo(() => {
    const query = textSearch.trim().toLocaleLowerCase('id-ID');
    if (!query) return transactions;
    return transactions.filter((transaction) =>
      `${sourceNames.get(transaction.sourceId) ?? ''} ${categoryNames.get(transaction.categoryId) ?? ''} ${transaction.note ?? ''}`
        .toLocaleLowerCase('id-ID')
        .includes(query),
    );
  }, [transactions, textSearch, sourceNames, categoryNames]);

  function openCreate() {
    setSelectedTransaction(undefined);
    setOpenDrawer(true);
  }

  function openEdit(transaction: Transaction) {
    setSelectedTransaction(transaction);
    setOpenDrawer(true);
  }

  function updateFilter(key: 'from' | 'to' | 'type' | 'categoryId' | 'sourceId', value?: string) {
    onSearchChange({ [key]: value || undefined, page: 1 });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Keuangan</p>
          <h1 className="text-2xl font-semibold tracking-tight">Transaksi</h1>
          <p className="text-sm text-muted-foreground">
            Catat dan tinjau pemasukan serta pengeluaran.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{total} transaksi</Badge>
          <Button onClick={openCreate}>Tambah transaksi</Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat transaksi</CardTitle>
          <CardDescription>
            Filter berdasarkan jenis, sumber dana, kategori, atau tanggal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <Select
              value={search.type ?? 'all'}
              onValueChange={(value) => updateFilter('type', value)}
            >
              <SelectTrigger aria-label="Filter jenis transaksi">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua jenis</SelectItem>
                <SelectItem value="expense">
                  <TypeBadge variant="expense">Pengeluaran</TypeBadge>
                </SelectItem>
                <SelectItem value="income">
                  <TypeBadge variant="income">Pemasukan</TypeBadge>
                </SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={search.sourceId ?? 'all'}
              onValueChange={(value) => updateFilter('sourceId', value)}
            >
              <SelectTrigger aria-label="Filter sumber dana">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua sumber</SelectItem>
                {sources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={search.categoryId ?? 'all'}
              onValueChange={(value) => updateFilter('categoryId', value)}
            >
              <SelectTrigger aria-label="Filter kategori">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua kategori</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Popover
              open={datePickerOpen}
              onOpenChange={(open) => {
                if (open) {
                  const from = parseDate(search.from);
                  setDraftDateRange(from ? { from, to: parseDate(search.to) } : undefined);
                }
                setDatePickerOpen(open);
              }}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="justify-start text-left font-normal"
                >
                  <CalendarDays className="size-4" />
                  <span className="truncate">{formatDateRange(search.from, search.to)}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-0">
                <Calendar
                  mode="range"
                  numberOfMonths={2}
                  selected={draftDateRange}
                  onSelect={(range) => setDraftDateRange(range as CalendarRange | undefined)}
                />
                <div className="flex justify-between border-t p-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setDraftDateRange(undefined)}
                  >
                    Hapus rentang
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDatePickerOpen(false)}
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        onSearchChange({
                          from: serializeDate(draftDateRange?.from),
                          to: serializeDate(draftDateRange?.to),
                          page: 1,
                        });
                        setDatePickerOpen(false);
                      }}
                    >
                      Terapkan
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Input
              type="search"
              placeholder="Cari transaksi..."
              aria-label="Cari transaksi"
              value={textSearch}
              onChange={(event) => setTextSearch(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
              <p className="font-medium">Transaksi gagal dimuat</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Sumber dana</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      {textSearch
                        ? 'Tidak ada transaksi yang cocok.'
                        : 'Belum ada transaksi untuk filter ini.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="whitespace-nowrap">
                        {dateFormatter.format(new Date(`${transaction.date}T00:00:00Z`))}
                      </TableCell>
                      <TableCell>
                        <TypeBadge variant={transaction.type}>
                          {transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                        </TypeBadge>
                      </TableCell>
                      <TableCell>
                        {categoryNames.get(transaction.categoryId) ?? 'Kategori dihapus'}
                      </TableCell>
                      <TableCell>
                        {sourceNames.get(transaction.sourceId) ?? 'Sumber dihapus'}
                      </TableCell>
                      <TableCell
                        className={`whitespace-nowrap font-medium ${transaction.type === 'income' ? 'text-emerald-600' : ''}`}
                      >
                        {transaction.type === 'income' ? '+' : '−'}
                        {money.format(transaction.amount)}
                      </TableCell>
                      <TableCell className="max-w-48 truncate">{transaction.note || '—'}</TableCell>
                      <TableCell className="text-right">
                        <TransactionAction
                          transaction={transaction}
                          onSaved={onSaved}
                          onEdit={() => openEdit(transaction)}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
          {!error && (
            <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>
                Menampilkan {visibleTransactions.length} dari {total} transaksi · Halaman{' '}
                {search.page}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={search.page <= 1}
                  onClick={() => onSearchChange({ page: search.page - 1 })}
                >
                  Sebelumnya
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={search.page * search.pageSize >= total}
                  onClick={() => onSearchChange({ page: search.page + 1 })}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionFormDrawer
        key={
          selectedTransaction
            ? `${selectedTransaction.id}:${selectedTransaction.updatedAt}`
            : 'create'
        }
        transaction={selectedTransaction}
        sources={sources}
        categories={categories}
        open={openDrawer}
        onOpenChange={setOpenDrawer}
        onSaved={onSaved}
      />
    </div>
  );
}
