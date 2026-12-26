import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui';

export function TransactionLoading() {
  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <CardTitle>Memuat transaksi...</CardTitle>
        <CardDescription>Mengambil riwayat transaksi Anda.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">Mohon tunggu sebentar.</CardContent>
    </Card>
  );
}
