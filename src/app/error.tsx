'use client';

import { ErrorStateCard } from '@/components/ErrorStateCard';

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorStateCard
      badgeLabel="Error 500"
      badgeVariant="red"
      title="Ada gangguan sementara di sistem"
      description="Tenang, datamu tetap aman. Silakan coba muat ulang halaman ini atau kembali ke beranda."
      primaryLabel="Coba Lagi"
      onRetry={() => reset()}
      secondaryLabel="Ke Beranda"
      secondaryHref="/"
    />
  );
}
