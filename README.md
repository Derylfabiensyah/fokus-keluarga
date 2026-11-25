# FokusKeluarga — Sinkronisasi Fokus Pelajar & Antrean Suruhan Orang Tua

Proyek ini dibuat untuk mengikuti **Traspac Competition 2027** (Bidang **Web/Mobile Apps**, Tema **Kehidupan Sehari-hari / Pendidikan**).

**Live Demo Vercel:** _(isi dengan URL Vercel setelah proses deploy selesai)_

## Latar Belakang & Keunikan Ide

Pelajar di rumah sering mengalami tiga masalah sekaligus: **gampang terdistraksi**, **malas memulai tugas**, dan **terpotong interupsi mendadak saat disuruh orang tua**. FokusKeluarga menjembatani komunikasi waktu di rumah:

1. **Status Fokus Real-Time**: Saat pelajar menyalakan sesi fokus, layar orang tua otomatis menampilkan status *Sedang Fokus* beserta estimasi waktu selesai.
2. **Antrean Jeda & Mode Mendesak**: Suruhan rutin dari orang tua otomatis masuk ke **Antrean Jeda** tanpa mengganggu layar fokus pelajar. Untuk hal darurat, orang tua dapat menandai **Mendesak**, dan pelajar dapat menjeda sesi tanpa kehilangan poin/streak.
3. **Pemecah Tugas (*Micro-Tasks*) & Poin Konsistensi**: Pelajar memecah tugas besar menjadi langkah kecil, mengumpulkan **Poin Konsistensi** serta **Streak Harian**, dan menerima **Apresiasi** langsung dari orang tua.

## Akun Demo (Untuk Pengujian Juri)

Setelah menjalankan `npm run db:seed`, akun berikut siap digunakan langsung di halaman `/login`:

- **Pelajar**: `pelajar@demo.id` / sandi: `demo1234` (Kode Gabung Keluarga: `FOKUS1`)
- **Orang Tua**: `ortu@demo.id` / sandi: `demo1234`

## Panduan Instalasi Lokal (3 Langkah)

1. **Salin repositori & pasang dependensi**
   ```bash
   npm install
   ```

2. **Siapkan environment Supabase & database**
   - Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, serta `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Sinkronkan skema Prisma dan isi data demo:
     ```bash
     npx prisma db push
     npm run db:seed
     ```
   - *(Opsional untuk pembaruan layar instan)*: Aktifkan **Supabase Realtime** (Replication) pada tabel `FocusSession`, `ParentErrand`, dan `Appreciation` di dashboard Supabase. Tanpa itu pun aplikasi tetap berjalan via *fallback polling* setiap 15 detik.

3. **Jalankan aplikasi**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di dua jendela browser berbeda (satu login sebagai **Pelajar**, satu sebagai **Orang Tua**).

## Pengujian Otomatis

```bash
npx vitest run
```

## Arsitektur Singkat

- **Framework**: Next.js App Router (TypeScript) + Tailwind CSS + PWA Manifest (`/manifest.webmanifest`)
- **Database & Realtime**: Supabase (PostgreSQL) via Prisma ORM + Supabase Realtime
- **Autentikasi & Keamanan**: `bcryptjs` password hashing, *signed HTTP-only session cookie* (`jose`), validasi skema (`zod`), serta otorisasi ketat `role` dan `familyId` di setiap Route Handler.
