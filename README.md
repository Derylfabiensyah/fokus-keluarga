# FokusKeluarga — Sinkronisasi Fokus Pelajar & Antrean Suruhan Orang Tua

Proyek ini dibuat untuk mengikuti **Traspac Competition 2027** (Bidang **Web/Mobile Apps**, Tema **Kehidupan Sehari-hari / Pendidikan**).

**Live Demo Vercel:** https://fokus.derylfabiensyah.com

## Latar Belakang & Keunikan Ide

Pelajar di rumah sering mengalami tiga masalah sekaligus: **gampang terdistraksi**, **malas memulai tugas**, dan **terpotong interupsi mendadak saat disuruh orang tua**. FokusKeluarga menjembatani komunikasi waktu di rumah:

1. **Status Fokus Real-Time**: Saat pelajar menyalakan sesi fokus, layar orang tua otomatis menampilkan status *Sedang Fokus* beserta estimasi waktu selesai.
2. **Antrean Jeda & Mode Mendesak**: Suruhan rutin dari orang tua otomatis masuk ke **Antrean Jeda** tanpa mengganggu layar fokus pelajar. Untuk hal darurat, orang tua dapat menandai **Mendesak**, dan pelajar dapat menjeda sesi tanpa kehilangan poin/streak.
3. **Pemecah Tugas (*Micro-Tasks*) & Poin Konsistensi**: Pelajar memecah tugas besar menjadi langkah kecil, mengumpulkan **Poin Konsistensi** serta **Streak Harian**, dan menerima **Apresiasi** langsung dari orang tua.

## Akun Demo (Untuk Pengujian Juri)

Setelah menjalankan `npm run db:seed`, akun berikut siap digunakan langsung di halaman `/login`:

- **Pelajar**: `pelajar@demo.id` / sandi: `demo1234` (Kode Gabung Keluarga: `FOKUS1`)
- **Orang Tua**: `ortu@demo.id` / sandi: `demo1234`

## Panduan Instalasi Lokal (4 Langkah)

1. **Clone repositori & pasang dependensi**
   ```bash
   git clone https://github.com/Derylfabiensyah/fokus-keluarga.git
   cd fokus-keluarga
   npm install
   ```

2. **Salin `.env.example` ke `.env.local` & isi kredensial Supabase**
   ```bash
   cp .env.example .env.local
   ```
   Isi `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (pastikan juga tersedia di `.env` jika menjalankan Prisma CLI langsung).

3. **Sinkronkan skema database & isi data demo**
   ```bash
   npx prisma db push
   npm run db:seed
   ```
   *(Opsional untuk pembaruan layar instan)*: Aktifkan **Supabase Realtime** (Replication) pada tabel `FocusSession`, `ParentErrand`, dan `Appreciation` di dashboard Supabase. Tanpa itu pun aplikasi tetap berjalan via *fallback polling* setiap 15 detik.

4. **Jalankan aplikasi**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di dua jendela browser berbeda (satu login sebagai **Pelajar**, satu sebagai **Orang Tua**).

## Pengujian Otomatis

```bash
npx vitest run
```

## Arsitektur Singkat

- **Framework**: Next.js 16 App Router (TypeScript) + Tailwind CSS 4 + PWA Manifest (`/manifest.webmanifest`)
- **Database & Realtime**: Supabase (PostgreSQL) via Prisma ORM + Supabase Realtime Broadcast
- **Skema Tabel (9 Model)**: `Family`, `User`, `StudyTask`, `MicroStep`, `FocusSession`, `ParentErrand`, `Appreciation`, `FamilyReward`, `RewardClaim`
- **Autentikasi & Keamanan**: `bcryptjs` password hashing, *signed HTTP-only session cookie* (`jose` HS256), validasi skema (`zod`), *rate limiting*, serta otorisasi ketat `role` dan `familyId` (401/403 guard) di setiap Route Handler dan `src/proxy.ts`.
