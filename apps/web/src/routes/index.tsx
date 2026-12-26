import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SidebarLayout,
} from '@repo/ui';

import { authClient } from '@/lib/auth';
import {
  ChartAreaIcon,
  Coins,
  CreditCardReader,
  FolderSync,
  HandCoins,
  PiggyBank,
  Tags,
  Wallet,
} from 'lucide-react';

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (!data) throw redirect({ to: '/login' });
    return { session: data };
  },
  component: HomePage,
});

const summary = [
  { title: 'Saldo saat ini', source: 'Sumber dana' },
  { title: 'Pemasukan bulan ini', source: 'Transaksi' },
  { title: 'Pengeluaran bulan ini', source: 'Anggaran' },
  { title: 'Target aktif', source: 'Target tabungan' },
];

const features = [
  { id: 'transactions', title: 'Transaksi', description: 'Catat pemasukan dan pengeluaran.' },
  { id: 'transfers', title: 'Transfer', description: 'Pindahkan saldo antar sumber dana.' },
  { id: 'sources', title: 'Sumber dana', description: 'Kelola rekening dan dompet.' },
  { id: 'categories', title: 'Kategori', description: 'Atur kategori transaksi.' },
  { id: 'budgets', title: 'Anggaran', description: 'Rencanakan batas pengeluaran.' },
  { id: 'goals', title: 'Target tabungan', description: 'Pantau alokasi dan progres target.' },
  {
    id: 'recurring',
    title: 'Transaksi berulang',
    description: 'Kelola jadwal dan persetujuan rutin.',
  },
  { id: 'reports', title: 'Laporan', description: 'Tinjau laporan per siklus.' },
  { id: 'notifications', title: 'Notifikasi', description: 'Lihat pembaruan aktivitas keuangan.' },
  { id: 'settings', title: 'Pengaturan', description: 'Atur siklus dan preferensi aplikasi.' },
];

function HomePage() {
  const { session } = Route.useRouteContext();
  const navigate = useNavigate();

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: '/login', replace: true });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section id="overview" className="space-y-1">
        <p className="text-sm text-muted-foreground">Ringkasan keuangan</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Selamat datang, {session.user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Pantau arus kas, anggaran, dan target keuangan Anda dalam satu tempat.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan">
        {summary.map(({ title, source }) => (
          <Card key={title}>
            <CardHeader className="gap-2 pb-2">
              <CardDescription>{title}</CardDescription>
              <CardTitle className="text-2xl">—</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Data tersedia dari {source}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Aktivitas keuangan</CardTitle>
            <CardDescription>Transaksi terbaru dan arus kas Anda.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed bg-muted/30 px-6 text-center">
              <p className="max-w-sm text-sm text-muted-foreground">
                Ringkasan transaksi akan muncul di sini setelah data keuangan tersedia.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Anggaran</CardTitle>
            <CardDescription>Pemakaian anggaran pada periode berjalan.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed bg-muted/30 px-6 text-center">
              <p className="text-sm text-muted-foreground">Belum ada ringkasan anggaran.</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Fitur keuangan</CardTitle>
          <CardDescription>Modul yang tersedia berdasarkan API aplikasi.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {features.map(({ id, title, description }) => (
            <a
              key={id}
              id={id}
              href={`#${id}`}
              className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
            >
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
            </a>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
