import Link from 'next/link';
import {
  Clock,
  ListChecks,
  BellRing,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pelajar Buat Ruang Belajar',
    desc: 'Daftar sebagai Pelajar, buat ruang keluarga, dan dapatkan 6 karakter Kode Gabung.',
  },
  {
    step: '02',
    title: 'Orang Tua Hubungkan Kode',
    desc: 'Daftar sebagai Orang Tua dan masukkan kode gabung untuk memantau sesi anak.',
  },
  {
    step: '03',
    title: 'Fokus & Hadiah Tersinkron',
    desc: 'Timer belajar, Antrean Jeda, apresiasi semangat, dan penukaran hadiah terhubung otomatis.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#D5DAE1]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 w-full">
        <header className="rounded-3xl sm:rounded-full bg-white border-2 border-[#9BB4D0] shadow-[0_4px_0_#9BB4D0] px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-[#162221] text-lg">
              FokusKeluarga
            </span>
            <span className="hidden sm:inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-[#D5DAE1] text-[#658ABB] border border-[#9BB4D0]">
              Traspac Competition 2027
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-extrabold text-[#52636E] hover:bg-[#EEF1F6] rounded-full transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-xs sm:text-sm font-extrabold bg-[#658ABB] hover:bg-[#52636E] text-white rounded-full shadow-[0_3px_0_#2E3B3C] transition"
            >
              Daftar Sekarang
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-8">
        {/* Hero */}
        <section className="rounded-[28px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_6px_0_#52636E] p-7 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#2E3B3C] border border-[#52636E] text-[#9BB4D0] text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5 text-[#9BB4D0]" />
              Sinkronisasi Fokus Pelajar &amp; Orang Tua di Rumah
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Belajar fokus tanpa memutus komunikasi dengan orang tua.
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#D5DAE1] leading-relaxed">
              Orang tua tahu kapan kamu sedang fokus belajar dan menitipkan
              suruhan ke <strong>Antrean Jeda</strong>—lengkap dengan pemecah
              tugas, poin konsistensi, dan hadiah keluarga.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white font-extrabold text-sm shadow-[0_4px_0_#2E3B3C] transition"
              >
                Daftar Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2E3B3C] hover:bg-[#52636E] border-2 border-[#52636E] text-white font-extrabold text-sm transition"
              >
                Masuk
              </Link>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center gap-2.5">
            <FocusBuddyMascot size={164} darkBg />
            <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#2E3B3C] border border-[#52636E] text-[#9BB4D0]">
              Kancil Fokus • Teman Belajar
            </span>
          </div>
        </section>

        {/* 3 Core Features */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-10 w-10 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Status Fokus Real-Time
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Saat pelajar memulai sesi fokus, layar orang tua otomatis
              menampilkan status <em>Sedang Fokus</em> beserta estimasi selesainya.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-10 w-10 rounded-xl bg-[#D5DAE1] text-[#52636E] flex items-center justify-center mb-4">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Antrean Jeda &amp; Mendesak
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Suruhan rutin ditampung di antrean jeda; urusan darurat bisa
              ditandai <strong>Mendesak</strong> agar pelajar jeda tanpa penalti.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-10 w-10 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Pemecah Tugas &amp; Toko Hadiah
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Pecah tugas berat jadi langkah kecil, kumpulkan poin &amp; streak
              konsistensi, lalu tukarkan dengan hadiah yang disetujui orang tua.
            </p>
          </div>
        </section>

        {/* How It Works (3 Steps) */}
        <section className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Cara Kerja dalam 3 Langkah
            </h2>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#D5DAE1] text-[#658ABB]">
              Pelajar ↔ Orang Tua Real-Time
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#EEF1F6] border border-[#9BB4D0] p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-[#658ABB] text-white text-xs font-extrabold">
                    {item.step}
                  </span>
                  <h3 className="font-display font-bold text-[#162221] text-sm">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs font-semibold text-[#52636E] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="rounded-[22px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_5px_0_#52636E] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg">
              Siap membangun kebiasaan belajar fokus bersama keluarga?
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#D5DAE1] mt-0.5">
              Buat akun Pelajar atau Orang Tua dalam hitungan detik dan mulai
              sesi pertamamu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white text-xs sm:text-sm font-extrabold shadow-[0_4px_0_#2E3B3C] transition text-center"
            >
              Buat Akun Gratis
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-2xl bg-[#2E3B3C] hover:bg-[#52636E] border-2 border-[#52636E] text-white text-xs sm:text-sm font-extrabold transition text-center"
            >
              Masuk
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
