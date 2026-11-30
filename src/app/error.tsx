'use client';

import { useEffect } from 'react';
import { ErrorStateCard } from '@/components/ErrorStateCard';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      JSON.stringify({
        event: 'ui.error_boundary',
        digest: error.digest ?? null,
        ts: new Date().toISOString(),
      })
    );
  }, [error]);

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
