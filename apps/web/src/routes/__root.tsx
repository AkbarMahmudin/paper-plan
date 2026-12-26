import {
  Outlet,
  createRootRoute,
  redirect,
  useLocation,
  useNavigate,
} from '@tanstack/react-router';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { Button, SidebarLayout } from '@repo/ui';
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
import { endpoints } from '@repo/shared-types';

const navigation = [
  {
    label: 'Ringkasan',
    links: [{ label: 'Dashboard', href: '#overview', icon: <ChartAreaIcon /> }],
  },
  {
    label: 'Keuangan',
    links: [
      { label: 'Transaksi', href: endpoints['transactions.list'].path, icon: <HandCoins /> },
      { label: 'Transfer', href: endpoints['transfers.list'].path, icon: <CreditCardReader /> },
      { label: 'Sumber dana', href: endpoints['sources.list'].path, icon: <Wallet /> },
      { label: 'Kategori', href: endpoints['categories.list'].path, icon: <Tags /> },
    ],
  },
  {
    label: 'Perencanaan',
    links: [
      { label: 'Anggaran', href: endpoints['budgets.list'].path, icon: <Coins /> },
      { label: 'Target tabungan', href: endpoints['goals.list'].path, icon: <PiggyBank /> },
      {
        label: 'Transaksi berulang',
        href: endpoints['recurringRules.list'].path,
        icon: <FolderSync />,
      },
    ],
  },
  {
    label: 'Lainnya',
    links: [
      { label: 'Laporan', href: '#reports' },
      { label: 'Notifikasi', href: '#notifications' },
      { label: 'Pengaturan', href: '#settings' },
      { label: 'Contoh komponen', href: '/example' },
    ],
  },
];

export const Route = createRootRoute({
  component: RootLayout,
  beforeLoad: async ({ location }) => {
    const { data } = await authClient.getSession();
    // The root route also wraps /login, so redirecting there from the root
    // would repeatedly redirect /login to itself.
    if (!data && location.pathname !== '/login') throw redirect({ to: '/login' });
    return { session: data };
  },
});

function RootLayout() {
  const { session } = Route.useRouteContext();
  const location = useLocation();
  const navigate = useNavigate();

  // Keep the public login route outside the authenticated application shell.
  if (location.pathname === '/login') return <Outlet />;

  if (!session) return <Outlet />;

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: '/login', replace: true });
  }

  return (
    <SidebarLayout
      brand="Paper Plan"
      brandDescription="Personal finance"
      sections={navigation}
      activeHref={location.pathname}
      title="Dashboard"
      user={{
        name: session.user.name,
        detail: session.user.email,
        image: session.user.image ?? '',
      }}
      onSignOut={() => void handleSignOut()}
      headerAction={
        <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
          Keluar
        </Button>
      }
      onNavigate={(to) => navigate({ to, replace: true })}
    >
      <div className="min-h-screen bg-background">
        <Outlet />

        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'TanStack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
      </div>
    </SidebarLayout>
  );
}
