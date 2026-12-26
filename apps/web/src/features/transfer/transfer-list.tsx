import { useMemo, useState } from 'react';
import type { Source, Transfer } from '@repo/shared-types';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from '@repo/ui';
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
import { ArrowRightLeft, CalendarDays } from 'lucide-react';
import { TransferAction } from './transfer-action';
import { TransferFormDrawer } from './transfer-form-drawer';
import type { TransferSearch } from './model';

interface TransferListProps {
  transfers: Transfer[];
  sources: Source[];
  total: number;
  error: string | null;
  search: TransferSearch;
  onSearchChange: (search: Partial<TransferSearch>) => void;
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

function serializeDate(value?: Date) {
  if (!value) return undefined;
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

function formatDateRange(from?: string, to?: string) {
  if (from && to) {
    return `${rangeDateFormatter.format(parseDate(from)!)} – ${rangeDateFormatter.format(parseDate(to)!)}`;
  }
  if (from) return `Dari ${rangeDateFormatter.format(parseDate(from)!)}`;
  if (to) return `Sampai ${rangeDateFormatter.format(parseDate(to)!)}`;
  return 'Pilih rentang tanggal';
}

export function TransferList({
  transfers,
  sources,
  total,
  error,
  search,
  onSearchChange,
  onRetry,
  onSaved,
}: TransferListProps) {
  const [textSearch, setTextSearch] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [draftDateRange, setDraftDateRange] = useState<CalendarRange | undefined>();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer>();
  const sourceNames = useMemo(() => new Map(sources.map((source) => [source.id, source.name])), [sources]);
  const visibleTransfers = useMemo(() => {
    const query = textSearch.trim().toLocaleLowerCase('id-ID');
    if (!query) return transfers;
    return transfers.filter((transfer) => {
      const fromName = sourceNames.get(transfer.fromSourceId) ?? '';
      const toName = sourceNames.get(transfer.toSourceId) ?? '';
      return `${fromName} ${toName} ${transfer.note ?? ''}`.toLocaleLowerCase('id-ID').includes(query);
    });
  }, [transfers, textSearch, sourceNames]);

  function openCreate() {
    setSelectedTransfer(undefined);
    setOpenDrawer(true);
  }

  function openEdit(transfer: Transfer) {
    setSelectedTransfer(transfer);
    setOpenDrawer(true);
  }

  function changeFilter(key: 'from' | 'to' | 'sourceId', value: string) {
    onSearchChange({ [key]: value || undefined, page: 1 });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Keuangan</p>
          <h1 className="text-2xl font-semibold tracking-tight">Transfer</h1>
          <p className="text-sm text-muted-foreground">Lihat dan catat perpindahan saldo antar sumber dana.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{total} transfer</Badge>
          <Button onClick={openCreate}>Tambah transfer</Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat transfer</CardTitle>
          <CardDescription>Filter berdasarkan sumber dana dan rentang tanggal.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select value={search.sourceId ?? 'all'} onValueChange={(value) => changeFilter('sourceId', value)}>
              <SelectTrigger aria-label="Filter sumber dana">
                <SelectValue placeholder="Semua sumber dana" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua sumber dana</SelectItem>
                {sources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>{source.name}</SelectItem>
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
                  aria-label="Pilih rentang tanggal transfer"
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
                  onSelect={(range) => {
                    setDraftDateRange(range as CalendarRange | undefined);
                  }}
                />
                <div className="flex justify-between border-t p-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDraftDateRange(undefined)}
                  >
                    Hapus rentang
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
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
              placeholder="Cari sumber atau catatan..."
              aria-label="Cari transfer"
              value={textSearch}
              onChange={(event) => setTextSearch(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
              <p className="font-medium">Transfer gagal dimuat</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>Coba lagi</Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Perpindahan</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTransfers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      {textSearch ? 'Tidak ada transfer yang cocok.' : 'Belum ada transfer untuk filter ini.'}
                    </TableCell>
                  </TableRow>
                ) : visibleTransfers.map((transfer) => (
                  <TableRow key={transfer.id}>
                    <TableCell className="whitespace-nowrap">
                      {dateFormatter.format(new Date(`${transfer.date}T00:00:00Z`))}
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-48 items-center gap-2">
                        <span className="truncate">{sourceNames.get(transfer.fromSourceId) ?? 'Sumber dihapus'}</span>
                        <ArrowRightLeft className="size-4 shrink-0 text-muted-foreground" aria-label="ke" />
                        <span className="truncate">{sourceNames.get(transfer.toSourceId) ?? 'Sumber dihapus'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium">{money.format(transfer.amount)}</TableCell>
                    <TableCell className="max-w-56 truncate">{transfer.note || '—'}</TableCell>
                    <TableCell className="text-right">
                      <TransferAction
                        transfer={transfer}
                        onSaved={onSaved}
                        onEdit={() => openEdit(transfer)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!error && (
            <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>
                Menampilkan {visibleTransfers.length} dari {total} transfer
                {total > 0 ? ` · Halaman ${search.page}` : ''}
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

      <TransferFormDrawer
        key={selectedTransfer ? `${selectedTransfer.id}:${selectedTransfer.updatedAt}` : 'create'}
        transfer={selectedTransfer}
        sources={sources}
        open={openDrawer}
        onOpenChange={setOpenDrawer}
        onSaved={onSaved}
      />
    </div>
  );
}
