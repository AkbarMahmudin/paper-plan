import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui';

export function TransferLoading() {
  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <CardTitle>Memuat transfer...</CardTitle>
        <CardDescription>Mengambil riwayat transfer Anda.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">Mohon tunggu sebentar.</CardContent>
    </Card>
  );
}
