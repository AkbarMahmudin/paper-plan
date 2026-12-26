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
} from '@repo/ui';

import { authClient } from '@/lib/auth';

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (data) throw redirect({ to: '/' });
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const result =
        mode === 'sign-up'
          ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
          : await authClient.signIn.email({ email: email.trim(), password });

      if (result.error) {
        setError(result.error.message ?? 'Autentikasi gagal. Periksa kembali data Anda.');
        return;
      }

      await navigate({ to: '/', replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setError(null);

    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}/`,
      });
      if (result.error) {
        setError(result.error.message ?? 'Tidak dapat masuk dengan Google.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="space-y-2 text-center">
        <Badge variant="secondary">Nx Fullstack Starter</Badge>
        <h1 className="text-3xl font-bold tracking-tight">
          {mode === 'sign-in' ? 'Selamat datang kembali' : 'Buat akun baru'}
        </h1>
        <p className="text-sm text-muted-foreground">Masuk untuk melanjutkan ke aplikasi.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{mode === 'sign-in' ? 'Masuk' : 'Daftar'}</CardTitle>
          <CardDescription>Gunakan email dan kata sandi Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'sign-up' && (
              <label className="block space-y-2 text-sm font-medium">
                Nama
                <Input
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nama Anda"
                />
              </label>
            )}
            <label className="block space-y-2 text-sm font-medium">
              Email
              <Input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@contoh.com"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              Kata sandi
              <Input
                type="password"
                autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Memproses...' : mode === 'sign-in' ? 'Masuk' : 'Buat akun'}
            </Button>
          </form>
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-2 text-xs text-muted-foreground">atau</span>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() => void signInWithGoogle()}
          >
            <span className="font-bold text-blue-600" aria-hidden="true">
              G
            </span>
            Lanjutkan dengan Google
          </Button>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {mode === 'sign-in' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button
              type="button"
              className="font-medium text-foreground underline underline-offset-4"
              onClick={() => {
                setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
                setError(null);
              }}
            >
              {mode === 'sign-in' ? 'Daftar' : 'Masuk'}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
