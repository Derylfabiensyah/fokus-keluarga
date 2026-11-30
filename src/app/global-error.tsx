'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      JSON.stringify({
        event: 'ui.global_error_boundary',
        digest: error.digest ?? null,
        ts: new Date().toISOString(),
      })
    );
  }, [error]);

  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-[#0F172A] px-4 font-sans antialiased">
        <div className="max-w-md w-full rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 text-center space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
            Error 500
          </span>
          <h1 className="text-xl font-semibold text-slate-900">
            Ada gangguan sementara di sistem
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tenang, datamu tetap aman. Silakan coba muat ulang halaman ini atau
            kembali ke beranda.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer"
            >
              Coba Lagi
            </button>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition"
            >
              Ke Beranda
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
