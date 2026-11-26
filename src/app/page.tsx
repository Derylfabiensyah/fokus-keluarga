import Link from 'next/link';
import {
  Clock,
  ListChecks,
  BellRing,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 w-full">
        <header className="rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-full bg-sky-500 text-white flex items-center justify-center font-display font-bold shadow-[0_3px_0_#0284c7]">
              FK
            </div>
            <span className="font-display font-bold text-slate-900 text-lg">
              FokusKeluarga
            </span>
            <span className="hidden sm:inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              Traspac Competition 2027
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-700 hover:bg-slate-100 rounded-full transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-xs sm:text-sm font-extrabold bg-sky-500 hover:bg-sky-400 text-white rounded-full shadow-[0_3px_0_#0284c7] transition"
            >
              Daftar
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full space-y-12">
        <section className="rounded-[28px] bg-slate-900 border-2 border-sky-400 shadow-[0_6px_0_#38bdf8] p-7 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-800 border border-sky-400/50 text-sky-300 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Sinkronisasi Fokus Pelajar &amp; Orang Tua di Rumah
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Belajar fokus tanpa memutus komunikasi dengan orang tua.
            </h1>
            <p className="text-sm sm:text-base font-semibold text-slate-300 leading-relaxed">
              Orang tua tahu kapan kamu sedang fokus belajar dan menitipkan
              suruhan ke <strong>Antrean Jeda</strong>—lengkap dengan pemecah
              tugas anti-malas, poin konsistensi, hadiah keluarga, dan penalti
              jika terlewat.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-sm shadow-[0_4px_0_#047857] transition"
              >
                Mulai / Coba Akun Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 text-white font-extrabold text-sm transition"
              >
                Buat Ruang Keluarga
              </Link>
            </div>
          </div>
          <div className="shrink-0">
            <FocusBuddyMascot size={156} darkBg />
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-[22px] bg-white p-6 border-2 border-sky-200 shadow-[0_5px_0_#bae6fd]">
            <div className="h-11 w-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Status Fokus Real-Time
            </h2>
            <p className="mt-2 text-sm font-semibold text-slate-600 leading-relaxed">
              Saat pelajar menyalakan sesi fokus, layar orang tua otomatis
              menampilkan status <em>Sedang Fokus</em> beserta estimasi selesai.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-rose-200 shadow-[0_5px_0_#fecdd3]">
            <div className="h-11 w-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Antrean Jeda &amp; Penalti
            </h2>
            <p className="mt-2 text-sm font-semibold text-slate-600 leading-relaxed">
              Suruhan rutin masuk antrean jeda; urusan darurat bisa ditandai{' '}
              <strong>Mendesak</strong> agar pelajar jeda tanpa penalti.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-emerald-200 shadow-[0_5px_0_#a7f3d0]">
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-slate-900 text-lg">
              Micro-Task &amp; Toko Hadiah
            </h2>
            <p className="mt-2 text-sm font-semibold text-slate-600 leading-relaxed">
              Pecah tugas berat jadi langkah kecil, kumpulkan poin &amp; streak,
              dan tukarkan dengan hadiah yang disetujui orang tua.
            </p>
          </div>
        </section>

        <section className="rounded-[22px] bg-amber-50 border-2 border-amber-300 shadow-[0_5px_0_#fcd34d] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-amber-950 text-base">
                Siap Diuji Langsung dengan 2 Peran (Pelajar &amp; Orang Tua)
              </h3>
              <p className="text-sm font-semibold text-amber-900 mt-0.5">
                Masuk dengan akun demo{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded">
                  pelajar@demo.id
                </code>{' '}
                atau{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded">
                  ortu@demo.id
                </code>{' '}
                (sandi: <code className="font-mono">demo1234</code>).
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white text-sm font-extrabold shadow-[0_4px_0_#b45309] transition text-center"
          >
            Masuk Sekarang
          </Link>
        </section>
      </main>
    </div>
  );
}
