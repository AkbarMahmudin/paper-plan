import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui';

export function SourceLoading() {
  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <CardTitle>Memuat sumber dana...</CardTitle>
        <CardDescription>Mengambil daftar sumber dana Anda.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">Mohon tunggu sebentar.</CardContent>
    </Card>
  );
}
