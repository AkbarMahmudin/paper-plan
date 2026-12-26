import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui';

export function CategoryLoading() {
  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <CardTitle>Memuat kategori...</CardTitle>
        <CardDescription>Mengambil daftar kategori Anda.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">Mohon tunggu sebentar.</CardContent>
    </Card>
  );
}
