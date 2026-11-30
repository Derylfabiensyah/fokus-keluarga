'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-[#0F172A] px-4 font-sans antialiased">
        <div className="max-w-md w-full rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-6 text-center space-y-4">
          <h1 className="text-xl font-semibold text-slate-900">
            Ada kendala tak terduga
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Terjadi kendala saat memuat aplikasi. Silakan coba lagi atau kembali
            ke beranda.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => reset()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer"
            >
              Coba Lagi
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
