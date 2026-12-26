import { useMemo, useState } from 'react';
import type { Source } from '@repo/shared-types';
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
import { Banknote, Landmark, Wallet } from 'lucide-react';
import { SourceAction } from './source-action';
import { SourceFormDrawer } from './source-form-drawer';
import { SourceStatusSelect } from './source-status-select';
import { TransferFormDrawer } from '@/features/transfer';

interface SourceListProps {
  sources: Source[];
  total: number;
  error: string | null;
  includeArchived: boolean;
  onIncludeArchivedChange: (value: boolean) => void;
  onRetry: () => void;
  onSaved: () => Promise<void>;
}

const sourceTypeLabels = {
  cash: 'Tunai',
  bank: 'Bank',
  ewallet: 'Dompet digital',
  other: 'Lainnya',
} as const;

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function SourceTypeIcon({ type }: { type: Source['type'] }) {
  if (type === 'bank') return <Landmark className="size-4" />;
  if (type === 'cash') return <Banknote className="size-4" />;
  return <Wallet className="size-4" />;
}

export function SourceList({
  sources,
  total,
  error,
  includeArchived,
  onIncludeArchivedChange,
  onRetry,
  onSaved,
}: SourceListProps) {
  const [search, setSearch] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedSource, setSelectedSource] = useState<Source>();
  const [transferSource, setTransferSource] = useState<Source>();
  const [transferDrawerOpen, setTransferDrawerOpen] = useState(false);
  const visibleSources = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    if (!query) return sources;
    return sources.filter((source) =>
      `${source.name} ${source.type}`.toLocaleLowerCase('id-ID').includes(query),
    );
  }, [sources, search]);

  function openCreate() {
    setSelectedSource(undefined);
    setOpenDrawer(true);
  }

  function openEdit(source: Source) {
    setSelectedSource(source);
    setOpenDrawer(true);
  }

  function openTransfer(source: Source) {
    setTransferSource(source);
    setTransferDrawerOpen(true);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Keuangan</p>
          <h1 className="text-2xl font-semibold tracking-tight">Sumber dana</h1>
          <p className="text-sm text-muted-foreground">Kelola rekening, dompet, dan saldo Anda.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{total} sumber dana</Badge>
          <Button onClick={openCreate}>Tambah sumber dana</Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Daftar sumber dana</CardTitle>
          <CardDescription>Kelola saldo dan status setiap sumber dana.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              size="sm"
              variant={includeArchived ? 'secondary' : 'outline'}
              aria-pressed={includeArchived}
              onClick={() => onIncludeArchivedChange(!includeArchived)}
            >
              {includeArchived ? 'Menyertakan arsip' : 'Tampilkan arsip'}
            </Button>
            <Input
              className="w-full sm:max-w-xs"
              type="search"
              placeholder="Cari sumber dana..."
              aria-label="Cari sumber dana"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
              <p className="font-medium">Sumber dana gagal dimuat</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sumber dana</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Saldo tersedia</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleSources.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      {search ? 'Tidak ada sumber dana yang cocok.' : 'Belum ada sumber dana.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleSources.map((source) => (
                    <TableRow key={source.id}>
                      <TableCell>
                        <div className="flex min-w-44 items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted">
                            <SourceTypeIcon type={source.type} />
                          </span>
                          <div>
                            <p className="font-medium">{source.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {sourceTypeLabels[source.type]}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{money.format(source.balance)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {money.format(source.availableBalance)}
                      </TableCell>
                      <TableCell>
                        <SourceStatusSelect source={source} onUpdated={onSaved} />
                      </TableCell>
                      <TableCell className="text-right">
                        <SourceAction
                          source={source}
                          onSaved={onSaved}
                          onEdit={() => openEdit(source)}
                          onTransfer={() => openTransfer(source)}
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
              Menampilkan {visibleSources.length} dari {total} sumber dana
            </p>
          )}
        </CardContent>
      </Card>

      <SourceFormDrawer
        key={selectedSource ? `${selectedSource.id}:${selectedSource.updatedAt}` : 'create'}
        source={selectedSource}
        open={openDrawer}
        onOpenChange={setOpenDrawer}
        onSaved={onSaved}
      />
      <TransferFormDrawer
        key={transferSource?.id ?? 'source-transfer'}
        sources={sources}
        initialFromSourceId={transferSource?.id}
        open={transferDrawerOpen}
        onOpenChange={setTransferDrawerOpen}
        onSaved={onSaved}
      />
    </div>
  );
}
