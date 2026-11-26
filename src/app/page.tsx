import Image from 'next/image';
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
    <div className="min-h-screen flex flex-col bg-[#D5DAE1]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 w-full">
        <header className="rounded-3xl sm:rounded-full bg-white border-2 border-[#9BB4D0] shadow-[0_4px_0_#9BB4D0] px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Image
              src="/mascot-kancil.jpg"
              alt="Logo FokusKeluarga"
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 rounded-full object-cover border-2 border-[#9BB4D0] shadow-[0_2px_0_#9BB4D0] shrink-0"
            />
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
              Daftar
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full space-y-12">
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
              tugas anti-malas, poin konsistensi, hadiah keluarga, dan penalti
              jika terlewat.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white font-extrabold text-sm shadow-[0_4px_0_#2E3B3C] transition"
              >
                Mulai / Coba Akun Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2E3B3C] hover:bg-[#52636E] border-2 border-[#52636E] text-white font-extrabold text-sm transition"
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
          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-11 w-11 rounded-2xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Status Fokus Real-Time
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Saat pelajar menyalakan sesi fokus, layar orang tua otomatis
              menampilkan status <em>Sedang Fokus</em> beserta estimasi selesai.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-11 w-11 rounded-2xl bg-[#D5DAE1] text-[#52636E] flex items-center justify-center mb-4">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Antrean Jeda &amp; Penalti
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Suruhan rutin masuk antrean jeda; urusan darurat bisa ditandai{' '}
              <strong>Mendesak</strong> agar pelajar jeda tanpa penalti.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]">
            <div className="h-11 w-11 rounded-2xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg">
              Micro-Task &amp; Toko Hadiah
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#52636E] leading-relaxed">
              Pecah tugas berat jadi langkah kecil, kumpulkan poin &amp; streak,
              dan tukarkan dengan hadiah yang disetujui orang tua.
            </p>
          </div>
        </section>

        <section className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-[#658ABB] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-[#162221] text-base">
                Siap Diuji Langsung dengan 2 Peran (Pelajar &amp; Orang Tua)
              </h3>
              <p className="text-sm font-semibold text-[#52636E] mt-0.5">
                Masuk dengan akun demo{' '}
                <code className="font-mono bg-[#EEF1F6] text-[#162221] px-1.5 py-0.5 rounded">
                  pelajar@demo.id
                </code>{' '}
                atau{' '}
                <code className="font-mono bg-[#EEF1F6] text-[#162221] px-1.5 py-0.5 rounded">
                  ortu@demo.id
                </code>{' '}
                (sandi: <code className="font-mono">demo1234</code>).
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-5 py-2.5 rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white text-sm font-extrabold shadow-[0_4px_0_#2E3B3C] transition text-center"
          >
            Masuk Sekarang
          </Link>
        </section>
      </main>
    </div>
  );
}
