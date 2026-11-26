import Link from 'next/link';
import {
  Clock,
  ListChecks,
  BellRing,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Users,
  HelpCircle,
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

const PROBLEMS = [
  'Konsentrasi belajar sering terputus panggilan atau suruhan mendadak.',
  'Orang tua tidak tahu kapan anak sedang benar-benar fokus atau sedang santai.',
  'Tugas besar terasa berat dan membuat pelajar mudah menunda.',
  'Kesepakatan antara waktu belajar, bantu rumah, dan main sering memicu debat.',
];

const SOLUTIONS = [
  'Status fokus & estimasi selesai tampil live di layar orang tua secara otomatis.',
  'Suruhan rutin masuk ke Antrean Jeda tanpa memotong sesi belajar yang berjalan.',
  'Pemecah Tugas membantu membagi pekerjaan berat menjadi langkah kecil ringan.',
  'Poin konsistensi, apresiasi semangat, dan Toko Hadiah membuat semua pihak sepakat.',
];

const STUDENT_FEATURES = [
  'Kokpit Fokus Landscape: timer tetap diam di kiri saat mengelola tugas di kanan.',
  'Pemecah Tugas langkah kecil dengan tombol Bersihkan Selesai sekali klik.',
  'Antrean Jeda & opsi jeda Mendesak tanpa penalti saat ada urusan darurat.',
  'Halaman Detail Poin & Toko Hadiah terpisah agar fokus tidak terganggu.',
];

const PARENT_FEATURES = [
  'Live Monitor real-time: lihat status fokus, tugas aktif, poin, dan streak anak.',
  'Kirim suruhan Normal (Antrean Jeda) atau Mendesak lengkap dengan aturan penalti.',
  'Kirim Semangat Cepat & pesan apresiasi langsung ke layar pelajar.',
  'Kelola daftar hadiah keluarga dan setujui klaim penukaran poin anak.',
];

const FAQS = [
  {
    q: 'Bagaimana cara menghubungkan akun Pelajar dan Orang Tua?',
    a: 'Setelah Pelajar mendaftar, aplikasi otomatis membuat 6 karakter Kode Gabung di tombol Kode Ortu pada navbar. Orang Tua cukup memasukkan kode tersebut saat mendaftar atau di halaman penghubung keluarga.',
  },
  {
    q: 'Bagaimana jika ada urusan rumah yang benar-benar mendesak?',
    a: 'Orang Tua dapat memilih prioritas Mendesak saat mengirim suruhan. Di layar pelajar akan muncul banner khusus dengan tombol Jeda Sesi (Tanpa Penalti) agar urusan darurat tetap tertangani.',
  },
  {
    q: 'Apakah timer fokus berhenti saat saya membuka halaman Toko Hadiah?',
    a: 'Tidak. Waktu selesai sesi (endsAt) tersimpan di server sehingga timer tetap berjalan akurat meski Anda berpindah ke halaman Detail Poin & Toko Hadiah lalu kembali ke ruang fokus.',
  },
  {
    q: 'Apakah FokusKeluarga nyaman digunakan di HP?',
    a: 'Ya. Halaman Pelajar dirancang khusus sebagai kokpit horizontal (mode landscape) agar timer dan daftar tugas tampil berdampingan, sementara halaman Orang Tua nyaman di mode portrait maupun landscape.',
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

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-10">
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

        {/* Problem vs Solution */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#658ABB]">
                Kenapa FokusKeluarga?
              </span>
              <h2 className="font-display font-bold text-[#162221] text-2xl">
                Mengubah gangguan rumah menjadi ritme belajar yang selaras
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF1F6] border border-[#9BB4D0] text-[#52636E] text-xs font-extrabold">
                Belajar Biasa di Rumah
              </div>
              <ul className="space-y-3">
                {PROBLEMS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-semibold text-[#52636E]"
                  >
                    <XCircle className="h-4 w-4 text-[#52636E] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[22px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_5px_0_#52636E] p-6 text-white space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2E3B3C] border border-[#52636E] text-[#9BB4D0] text-xs font-extrabold">
                Dengan FokusKeluarga
              </div>
              <ul className="space-y-3">
                {SOLUTIONS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-semibold text-[#D5DAE1]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#9BB4D0] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How It Works (3 Steps) */}
        <section className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-[#162221] text-lg sm:text-xl">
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

        {/* 2-Role Breakdown */}
        <section className="space-y-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#658ABB]">
              Dua Peran, Satu Ritme
            </span>
            <h2 className="font-display font-bold text-[#162221] text-2xl">
              Dirancang khusus untuk Pelajar &amp; Orang Tua
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-[#162221] text-lg">
                    Ruang Pelajar
                  </h3>
                </div>
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#EEF1F6] text-[#658ABB] border border-[#9BB4D0]">
                  Kokpit Landscape
                </span>
              </div>
              <ul className="space-y-2.5">
                {STUDENT_FEATURES.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm font-semibold text-[#52636E]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#658ABB] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#D5DAE1] text-[#52636E] flex items-center justify-center shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-[#162221] text-lg">
                    Dashboard Orang Tua
                  </h3>
                </div>
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#EEF1F6] text-[#52636E] border border-[#9BB4D0]">
                  Portrait &amp; Landscape
                </span>
              </div>
              <ul className="space-y-2.5">
                {PARENT_FEATURES.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm font-semibold text-[#52636E]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#52636E] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center shrink-0">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h2 className="font-display font-bold text-[#162221] text-lg sm:text-xl">
              Pertanyaan yang Sering Ditanyakan
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl bg-[#EEF1F6] border border-[#9BB4D0] px-4 py-3"
              >
                <summary className="cursor-pointer font-display font-bold text-sm text-[#162221] list-none flex items-center justify-between gap-3">
                  <span>{item.q}</span>
                  <span className="text-[#658ABB] font-extrabold text-base group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-xs sm:text-sm font-semibold text-[#52636E] leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="rounded-[22px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_5px_0_#52636E] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
          <div>
            <h3 className="font-display font-bold text-lg sm:text-xl">
              Siap membangun kebiasaan belajar fokus bersama keluarga?
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#D5DAE1] mt-1">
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

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 pt-2 w-full">
        <div className="rounded-2xl bg-white/80 border border-[#9BB4D0] px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold text-[#52636E]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-[#162221] text-sm">
              FokusKeluarga
            </span>
            <span>•</span>
            <span>Traspac Competition 2027</span>
          </div>
          <div className="flex items-center gap-4 font-extrabold">
            <Link href="/login" className="hover:text-[#162221] transition">
              Masuk
            </Link>
            <Link href="/register" className="text-[#658ABB] hover:text-[#162221] transition">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
