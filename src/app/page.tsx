import Link from 'next/link';
import {
  Clock,
  ListChecks,
  BellRing,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50/70 via-slate-50 to-white">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight">
                FokusKeluarga
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                Traspac Competition 2027
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20 w-full">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/80 text-blue-700 text-xs font-semibold mb-5">
            <Sparkles className="h-3.5 w-3.5" />
            Sinkronisasi Fokus Pelajar &amp; Orang Tua di Rumah
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Belajar fokus tanpa memutus komunikasi dengan orang tua.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            FokusKeluarga menjembatani waktu fokus pelajar dengan kebutuhan
            rumah tangga. Orang tua tahu kapan anak sedang fokus dan dapat
            menitipkan suruhan ke <strong>Antrean Jeda</strong>—tanpa memotong
            konsentrasi di tengah belajar.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition shadow-sm"
            >
              Mulai / Coba Akun Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-50 transition"
            >
              Buat Ruang Keluarga Baru
            </Link>
          </div>
        </div>

        <section className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">
              Status Fokus Real-Time
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Saat pelajar menyalakan sesi fokus, layar orang tua otomatis
              menampilkan status <em>Sedang Fokus</em> beserta estimasi waktu
              selesai.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">
              Antrean Jeda &amp; Mode Mendesak
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Suruhan rutin masuk antrean untuk dikerjakan saat jeda. Urusan
              darurat bisa ditandai <strong>Mendesak</strong> agar pelajar
              menjeda sesi tanpa penalti poin.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">
              Micro-Task &amp; Poin Konsistensi
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Pecah tugas berat menjadi langkah kecil agar rasa malas berkurang,
              kumpulkan poin &amp; streak, dan dapatkan apresiasi langsung dari
              orang tua.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl bg-slate-900 text-slate-100 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-white">
                Siap Diuji Langsung dengan 2 Peran (Pelajar &amp; Orang Tua)
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Masuk dengan akun demo{' '}
                <code className="text-amber-300">pelajar@demo.id</code> atau{' '}
                <code className="text-amber-300">ortu@demo.id</code> (sandi:{' '}
                <code className="text-amber-300">demo1234</code>).
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition text-center"
          >
            Masuk Sekarang
          </Link>
        </section>
      </main>
    </div>
  );
}
