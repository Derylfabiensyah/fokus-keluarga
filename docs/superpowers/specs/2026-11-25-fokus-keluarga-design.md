# Design Spec: Aplikasi Sinkronisasi Fokus Pelajar & Orang Tua (Traspac Competition 2027)

## 1. Intent & Latar Belakang (The Why)
Aplikasi ini dibuat untuk mengikuti **Traspac Competition 2027** bidang **Web/Mobile Apps** (Tema: *Kehidupan Sehari-hari* / *Pendidikan*), yang dikerjakan secara individu oleh siswa kelas 12 SMK jurusan PPLG/RPL dengan batas pengumpulan **30 Desember 2026**.

Masalah nyata yang ingin diselesaikan berasal dari keseharian pelajar di rumah saat mengerjakan tugas atau belajar:
1. **Sering terinterupsi mendadak** karena disuruh orang tua di tengah waktu fokus.
2. **Sering malas memulai** (*procrastination*) saat melihat tugas terasa berat.
3. **Mudah terdistraksi** di tengah pengerjaan tugas.

Aplikasi produktivitas biasa hanya fokus pada *timer* atau *to-do list* pribadi, tanpa menjembatani komunikasi waktu antara pelajar dan orang tua di rumah. Aplikasi ini menggabungkan **Status Fokus & Antrean Suruhan Orang Tua** sebagai inti sistem, didukung fitur **pemecah tugas kecil (*micro-task*) dan poin konsistensi** untuk menekan rasa malas serta distraksi.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
- Menyediakan sinkronisasi **real-time** antara peran **Pelajar** dan **Orang Tua** untuk status fokus dan antrean tugas rumah, dapat diakses langsung lewat URL publik (**Vercel**) maupun perangkat HP (PWA).
- Membantu pelajar memulai tugas tanpa terasa berat lewat pemecahan tugas menjadi langkah-langkah kecil (*micro-steps*) dan pengingat konsistensi (*points/streak*).
- Memenuhi seluruh aspek penilaian Traspac Competition 2027 (Bobot 100):
  - **Logika Code (15)** & **Pengetahuan Dasar Code (10)**
  - **User Interface (15)** & **Performa Sistem (10)**
  - **Keamanan Aplikasi / Session (10)** & **Penggunaan Database / Query (10)**
  - **Easy Development / Kemudahan Instalasi (10)**
  - **Kreativitas Ide (10)** & **Kerapihan Code (10)**

### Non-Goals
- Bukan aplikasi chat/telepon/video call keluarga.
- Bukan aplikasi *parental control* yang memblokir aplikasi lain di tingkat sistem operasi Android/iOS.
- Bukan aplikasi *mobile native* terpisah (menggunakan Web App responsif / PWA).

### Anti-Goals
- **Over-engineering / Feature bloat**: Menumpuk terlalu banyak fitur yang membuat proyek tidak selesai rapi sebelum 30 Desember 2026.
- **Instalasi lokal yang membingungkan juri**: Wajib menyertakan `.env.example`, script migrasi + *seed* data demo, serta tautan **Live Demo Vercel** di `README.md`.
- **Kesan "alat mengontrol"**: Alur yang membuat pelajar atau orang tua merasa diawasi kaku, alih-alih saling menghargai waktu masing-masing.

---

## 3. Constraints
- **Peserta**: Individu (1 orang, siswa kelas 12 PPLG/RPL).
- **Timeline**: Batas pengumpulan karya **30 Desember 2026** (~5 minggu dari 25 November 2026), meliputi **Software Sistem (GitHub)**, **Video Demo/Presentasi**, dan **Pitch Deck**.
- **Orisinalitas**: Karya baru, orisinil, belum pernah dilombakan sebelumnya.
- **Deployment & Database**: Berjalan di **Vercel (serverless)** dengan **Supabase (PostgreSQL)**.

---

## 4. Approaches Considered
1. **Web Full-Stack Monolith (Laravel + Tailwind/Blade + MySQL)**
   - *Trade-off*: Cepat dibangun dan mudah diinstal lokal, tetapi pembaruan status antar layar pelajar dan orang tua tidak seinstan *real-time* tanpa setup tambahan dan tidak berjalan native di Vercel serverless.
2. **Web App Modern Real-Time / PWA (Next.js + Supabase + Vercel)** — **[DIPILIH]**
   - *Trade-off*: Membutuhkan konfigurasi environment Supabase saat dijalankan lokal, namun memberikan sinkronisasi status *real-time* paling mulus, bisa langsung diuji juri lewat URL Vercel tanpa setup, serta responsif/PWA di HP orang tua & laptop pelajar.
3. **Hybrid Mobile (Flutter + REST API)**
   - *Trade-off*: Terasa paling native di HP, tetapi mengelola 2 codebase sendirian dalam 5 minggu berisiko tinggi dan menyulitkan juri saat menguji dari GitHub.

---

## 5. Arsitektur & Desain Produk (Decisions & Our Calls)

### A. Alur & Fitur Utama
1. **Autentikasi & Ruang Keluarga (*Family Pairing*)** *(Keamanan & Session)*
   - Registrasi/Login berbasis *session* aman (HTTP-only signed cookie / Supabase Auth session dengan validasi server-side) dengan dua peran: `STUDENT` dan `PARENT`.
   - **[Keputusan Usulan Kami] Kapasitas Ruang Keluarga**: Setiap Ruang Keluarga berisi **1 Pelajar** dan dapat diikuti oleh **1 atau lebih Orang Tua** (mis. Ayah & Ibu) menggunakan **Kode Gabung** 6 karakter. Ini menjaga UI dashboard Orang Tua tetap sederhana dan selesai tepat waktu sebelum 30 Desember.
   - Setiap query dan endpoint API memvalidasi `session`, `role`, dan `familyId` agar data antar keluarga terisolasi penuh.

2. **Pemecah Tugas (*Micro-Tasks*) & Sesi Fokus** *(Anti-Malas & Anti-Distraksi)*
   - Pelajar membuat tugas belajar beserta daftar **langkah kecil (*micro-steps*)** yang bisa dicentang satu per satu.
   - Pelajar memulai **Sesi Fokus** dengan durasi pilihan (mis. 25 menit / 45 menit / kustom).
   - Saat sesi aktif, status pelajar otomatis berubah menjadi **"Sedang Fokus"** lengkap dengan estimasi waktu selesai (`endsAt`).
   - Jika sesi dihentikan di tengah jalan, pelajar dapat memilih alasan singkat (mis. *distraksi HP*, *lelah*, *interupsi*) untuk mencatat pola gangguan.

3. **Status Fokus & Antrean Suruhan Orang Tua (*Break Queue*)** *(Fitur Krusial)*
   - Layar Orang Tua menampilkan status pelajar secara **real-time**:
     - **"Sedang Fokus"** (menampilkan sisa waktu / estimasi selesai),
     - **"Dijeda (Urusan Mendesak)"**,
     - **"Tersedia / Jeda"**, atau
     - **"Offline"**.
   - **[Keputusan Usulan Kami] Definisi Status "Offline"**: Status diturunkan dari data di database agar tidak berkedip saat tab HP ditutup sebentar—jika ada sesi `ACTIVE` dan waktu belum melewati `endsAt`, status tetap **"Sedang Fokus"**; jika sesi `PAUSED`, status **"Dijeda"**; jika tidak ada sesi aktif dan aktivitas terakhir (`lastActiveAt`) > 5 menit yang lalu, status menjadi **"Offline"**; selain itu **"Tersedia / Jeda"**.
   - Orang Tua dapat mengirim suruhan/tugas rumah (judul, catatan singkat, prioritas: **Normal / Masuk Antrean** atau **Mendesak**).
   - Jika pelajar sedang fokus dan prioritasnya **Normal**, suruhan masuk ke **Antrean Jeda** tanpa mengganggu layar fokus pelajar.
   - **[Keputusan Usulan Kami] Perilaku Suruhan "Mendesak"**: Jika ditandai **Mendesak**, layar pelajar langsung memunculkan banner prioritas dengan opsi **"Jeda Sesi & Kerjakan Sekarang"** (mengubah status sesi ke `PAUSED` tanpa memotong poin/streak, sisa durasi dapat dilanjutkan setelah suruhan selesai) atau **"Tandai Selesai"**.
   - Saat sesi fokus selesai, daftar suruhan di Antrean Jeda muncul untuk dikerjakan dan ditandai selesai oleh pelajar.

4. **Poin Konsistensi, Streak, & Apresiasi Orang Tua** *(Umpan Balik)*
   - Menyelesaikan sesi fokus dan menyelesaikan tugas rumah sama-sama menambah **Poin Konsistensi** dan **Streak Harian**.
   - Orang Tua dapat melihat ringkasan aktivitas hari itu dan mengirim **Apresiasi** (reaksi/catatan singkat) saat anak menyelesaikan tugas.

### B. Arsitektur Teknis (Next.js + Supabase + Vercel)
- **Framework**: **Next.js (App Router, TypeScript)** + **Tailwind CSS**, dilengkapi manifest **PWA** agar bisa dipasang di *home screen* HP.
- **Database**: **Supabase (PostgreSQL)** diakses menggunakan **Prisma ORM** (dengan `DIRECT_URL` untuk migrasi dan `DATABASE_URL` pooled untuk runtime serverless Vercel).
- **Real-Time Sync**: **Supabase Realtime** (subscribe ke perubahan tabel `FocusSession` dan `ParentErrand` berdasarkan `familyId`) agar pembaruan status dan antrean suruhan bekerja penuh di lingkungan *serverless* Vercel tanpa server WebSocket terpisah.
- **Keamanan & Session**: Password hashing (`bcryptjs`) + **signed HTTP-only session cookie** (`jose`) + otorisasi `role` dan `familyId` di setiap Route Handler / Server Action.
- **Seed Data Demo**: Script `npm run db:seed` yang membuat 1 akun Pelajar, 1 akun Orang Tua dalam 1 keluarga, contoh tugas belajar, dan contoh antrean suruhan agar juri langsung bisa menguji dua peran.

---

## 6. Deliverables Lomba (Di Luar Kode)
- **Repositori GitHub + Live Demo Vercel**: Kode bersih, terstruktur, komentar jelas, `.env.example`, `README.md` berisi link Vercel Live Demo dan langkah instalasi lokal.
- **Video Demo & Presentasi**: Alur skenario nyata 2 layar berdampingan (Pelajar menyalakan Sesi Fokus -> Orang Tua mengirim suruhan masuk antrean -> Sesi selesai -> Pelajar mengerjakan suruhan & dapat poin/apresiasi).
- **Pitch Deck**: Latar belakang masalah, solusi & keunikan, arsitektur sistem, demo screenshot, dan link GitHub.

---

## 7. What's Left to the Builder
- Desain detail antarmuka (halaman Login/Register, Dashboard Pelajar, Focus Mode View, Dashboard Orang Tua, Riwayat & Statistik).
- Desain skema database Prisma secara rinci (`User`, `Family`, `StudyTask`, `MicroStep`, `FocusSession`, `ParentErrand`, `Appreciation`).
- Konfigurasi Supabase Realtime channel per `familyId` & fallback refresh ringan.
- Pengujian logika transisi status sesi (`ACTIVE` / `PAUSED` / `COMPLETED` / `CANCELLED`) dan otorisasi antar peran.
