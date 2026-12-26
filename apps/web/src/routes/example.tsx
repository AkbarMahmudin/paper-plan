import { useState, type FormEvent } from 'react';
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SidebarLayout,
} from '@repo/ui';
import { Icon, IconPicker, type IconName } from '@repo/ui/components/ui/icon-picker/icon-picker';
import { greetingQuerySchema, type Greeting } from '@repo/shared-types';

import { type UploadedFile } from '@/api/file-storage';
import { fetchGreeting } from '@/api/greeting';
import { FileUploadField } from '@/features/file-upload-field';
import { getErrorMessage } from '@/lib/api';
import { authClient } from '@/lib/auth';

export const Route = createFileRoute('/example')({
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (!data) throw redirect({ to: '/login' });
    return { session: data };
  },
  component: ExamplePage,
});

function ExamplePage() {
  const { session } = Route.useRouteContext();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState<Greeting | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<IconName>('wallet');
  const [, setUploadedFiles] = useState<UploadedFile[]>([]);

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: '/login', replace: true });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const query = greetingQuerySchema.safeParse({ name: name || undefined });
      if (!query.success) {
        setError(query.error.issues[0]?.message ?? 'Input tidak valid');
        return;
      }
      setGreeting(await fetchGreeting(query.data));
    } catch (cause) {
      setGreeting(null);
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SidebarLayout
      brand="Paper Plan"
      brandDescription="Personal finance"
      sections={[
        {
          label: 'Navigasi',
          links: [
            { label: 'Dashboard', href: '/' },
            { label: 'Contoh komponen', href: '/example' },
          ],
        },
      ]}
      activeHref="/example"
      title="Contoh komponen"
      user={{ name: session.user.name, detail: session.user.email }}
      onSignOut={() => void handleSignOut()}
      onNavigate={() => {}}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="space-y-2">
          <Badge variant="secondary">UI examples</Badge>
          <h1 className="text-2xl font-semibold tracking-tight">Contoh komponen</h1>
          <p className="text-sm text-muted-foreground">
            Contoh penggunaan komponen UI dan integrasi endpoint pada aplikasi web.
          </p>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Greeting API</CardTitle>
            <CardDescription>
              Masukkan nama lalu kirim request ke endpoint greeting.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
              <Input
                placeholder="Nama kamu"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Button type="submit" disabled={loading}>
                {loading ? 'Loading...' : 'Sapa'}
              </Button>
            </form>
            {greeting && (
              <div className="rounded-md border bg-muted/50 p-4">
                <p className="font-medium">{greeting.message}</p>
                <p className="text-xs text-muted-foreground">{greeting.timestamp}</p>
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Icon picker</CardTitle>
            <CardDescription>Pilih ikon Lucide yang akan digunakan pada aplikasi.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <IconPicker
              value={selectedIcon}
              onValueChange={setSelectedIcon}
              searchPlaceholder="Cari ikon..."
              triggerPlaceholder="Pilih ikon"
              modal
            >
              <Button type="button" variant="outline" className="justify-start gap-2">
                <Icon name={selectedIcon} className="size-4" />
                {selectedIcon}
              </Button>
            </IconPicker>
            <div className="flex items-center gap-3 rounded-md border bg-muted/50 p-4">
              <Icon name={selectedIcon} className="size-6" />
              <p className="text-sm">
                Ikon terpilih: <code>{selectedIcon}</code>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upload file</CardTitle>
            <CardDescription>
              Upload gambar atau PDF, maksimal satu file berukuran 10 MB.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadField onChange={setUploadedFiles} />
          </CardContent>
        </Card>
      </div>
    </SidebarLayout>
  );
}
