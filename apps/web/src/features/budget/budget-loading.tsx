import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui';

export function BudgetLoading() {
  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <CardTitle>Memuat anggaran...</CardTitle>
        <CardDescription>Mengambil anggaran dan pemakaiannya.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">Mohon tunggu sebentar.</CardContent>
    </Card>
  );
}
