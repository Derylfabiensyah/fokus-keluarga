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
  Zap,
  Gift,
} from 'lucide-react';
import { BrandMascot2D, Mascot3DStage } from '@/components/FocusBuddyMascot';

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
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] bg-dot-grid text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 w-full">
        <header className="rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMascot2D size={36} />
            <span className="font-display font-semibold tracking-tight text-slate-900 text-xl">
              FokusKeluarga
            </span>
            <span className="hidden sm:inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#DBEAFE] text-[#1E40AF]">
              Traspac Competition 2027
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-full transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-xs sm:text-sm font-bold bg-blue-600 hover:bg-[#1D4ED8] text-white rounded-full shadow-[0_3px_0_#1E40AF] transition"
            >
              Daftar Sekarang
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-10">
        {/* Hero with Live Sync Preview */}
        <section className="rounded-[28px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_8px_0_#1E3A5F] p-6 sm:p-10 text-white grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F2F3D] border border-slate-700 text-blue-300 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              Sinkronisasi Fokus Pelajar &amp; Orang Tua Real-Time
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              Belajar fokus tanpa memutus komunikasi dengan orang tua.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Orang tua tahu kapan kamu sedang fokus belajar dan menitipkan
              suruhan ke <strong className="text-white">Antrean Jeda</strong>
              —lengkap dengan pemecah tugas, poin konsistensi, dan toko hadiah
              keluarga.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 transition"
              >
                Daftar Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#1F2F3D] hover:bg-slate-800 border-2 border-slate-700 text-white font-bold text-sm transition"
              >
                Masuk
              </Link>
            </div>
          </div>

          {/* Hero 3D Mascot Stage (260px-300px, frameless over radial glow, zero 2D mixing) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center text-center gap-3">
            <Mascot3DStage
              size={280}
              priority
              darkSurface
              withGlow
              className="w-[230px] sm:w-[280px] h-auto mx-auto"
            />
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E2E3B] border border-slate-600 text-xs font-bold text-slate-100">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Kancil &amp; Semut • Cerdik Fokus, Tekun Bersama</span>
            </div>
            <div className="w-full max-w-sm rounded-xl bg-[#1E2E3B]/90 border border-slate-700/80 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-blue-200 tabular-nums">
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                Raka • 18:42 AKTIF
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
                <Zap className="h-3 w-3 text-[#F59E0B] fill-[#F59E0B]" />
                Antrean Ibu Sari • 45 Poin
              </span>
            </div>
          </div>
        </section>

        {/* 3 Core Features with Distinct Semantic Colors */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-[22px] bg-white p-6 border-2 border-slate-200 hover:border-blue-300 shadow-[0_5px_0_#e2e8f0] transition">
            <div className="h-11 w-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">
              Status Fokus Real-Time
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Saat pelajar memulai sesi fokus, layar orang tua otomatis
              menampilkan status <em>Sedang Fokus</em> beserta estimasi selesainya.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-slate-200 hover:border-amber-300 shadow-[0_5px_0_#e2e8f0] transition">
            <div className="h-11 w-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">
              Antrean Jeda &amp; Mendesak
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Suruhan rutin ditampung di antrean jeda; urusan darurat bisa
              ditandai <strong>Mendesak</strong> agar pelajar jeda tanpa penalti.
            </p>
          </div>

          <div className="rounded-[22px] bg-white p-6 border-2 border-slate-200 hover:border-emerald-300 shadow-[0_5px_0_#e2e8f0] transition">
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">
              Pemecah Tugas &amp; Toko Hadiah
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Pecah tugas berat jadi langkah kecil, kumpulkan poin &amp; streak
              konsistensi, lalu tukarkan dengan hadiah yang disetujui orang tua.
            </p>
          </div>
        </section>

        {/* Problem vs Solution */}
        <section className="space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Filosofi Kancil &amp; Semut
            </span>
            <h2 className="font-bold text-slate-900 text-2xl mt-0.5">
              Mengubah gangguan rumah menjadi ritme belajar yang selaras
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              <strong>Kancil</strong> melambangkan kecerdikan pelajar mengatur fokus dan gangguan, sementara <strong>Semut</strong> melambangkan ketekunan langkah kecil dan gotong royong bersama orang tua.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEE2E2] border border-[#EF4444] text-[#991B1B] text-xs font-bold">
                Belajar Biasa di Rumah
              </div>
              <ul className="space-y-3">
                {PROBLEMS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-600"
                  >
                    <XCircle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FAE5] border border-[#10B981] text-[#065F46] text-xs font-bold">
                Dengan FokusKeluarga
              </div>
              <ul className="space-y-3">
                {SOLUTIONS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How It Works (3 Steps) */}
        <section id="cara-kerja" className="scroll-mt-6 rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900 text-lg sm:text-xl">
              Cara Kerja dalam 3 Langkah
            </h2>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#DBEAFE] text-[#1E40AF]">
              Pelajar ↔ Orang Tua Real-Time
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#F7F9FC] border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2-Role Breakdown */}
        <section id="fitur" className="scroll-mt-6 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Dua Peran, Satu Ritme
            </span>
            <h2 className="font-bold text-slate-900 text-2xl mt-0.5">
              Dirancang khusus untuk Pelajar &amp; Orang Tua
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    Ruang Pelajar
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1E40AF]">
                  Kokpit Landscape
                </span>
              </div>
              <ul className="space-y-2.5">
                {STUDENT_FEATURES.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    Dashboard Orang Tua
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E]">
                  Portrait &amp; Landscape
                </span>
              </div>
              <ul className="space-y-2.5">
                {PARENT_FEATURES.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-6 rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg sm:text-xl">
              Pertanyaan yang Sering Ditanyakan
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl bg-[#F7F9FC] border border-slate-200 px-4 py-3"
              >
                <summary className="cursor-pointer font-bold text-sm text-slate-900 list-none flex items-center justify-between gap-3">
                  <span>{item.q}</span>
                  <span className="text-[#2563EB] font-bold text-base group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]">
              <Gift className="h-3.5 w-3.5" />
              Mulai Kebiasaan Belajar Positif
            </div>
            <h3 className="font-display font-semibold text-lg sm:text-xl text-slate-900">
              Siap membangun kebiasaan belajar fokus bersama keluarga?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Buat akun Pelajar atau Orang Tua dalam hitungan detik dan mulai
              sesi pertamamu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-[0_4px_0_#1E40AF] transition text-center"
            >
              Buat Akun Gratis
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-2xl bg-[#F7F9FC] hover:bg-slate-100 border-2 border-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition text-center"
            >
              Masuk
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#16222B] text-white border-t-2 border-[#2563EB]/40 mt-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <BrandMascot2D size={36} />
                <span className="font-display font-semibold text-white text-lg tracking-tight">
                  FokusKeluarga
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
                Platform sinkronisasi fokus belajar pelajar dan komunikasi
                keluarga secara real-time tanpa memutus konsentrasi.
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[#1F2F3D] border border-slate-700 text-blue-300">
                Kancil &amp; Semut • Pelajar ↔ Orang Tua
              </span>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Fitur &amp; Panduan
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <a href="#cara-kerja" className="hover:text-white transition">
                    Cara Kerja 3 Langkah
                  </a>
                </li>
                <li>
                  <a href="#fitur" className="hover:text-white transition">
                    Ruang Pelajar &amp; Dashboard Orang Tua
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition">
                    Pertanyaan Umum (FAQ)
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Akses Cepat
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <Link href="/login" className="hover:text-white transition">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="text-amber-300 hover:text-amber-200 font-semibold transition"
                  >
                    Daftar Keluarga Baru
                  </Link>
                </li>
                <li>
                  <Link href="/student" className="hover:text-white transition">
                    Ruang Pelajar
                  </Link>
                </li>
                <li>
                  <Link href="/parent" className="hover:text-white transition">
                    Dashboard Orang Tua
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700/80 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              &copy; 2027 FokusKeluarga. Kebiasaan belajar positif bersama
              keluarga.
            </span>
            <span className="font-semibold text-slate-300">
              Traspac Competition 2027
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
