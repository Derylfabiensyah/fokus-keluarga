'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  BellRing,
  Clock,
  Gift,
  KeyRound,
  UserPlus,
} from 'lucide-react';
import { Mascot3DStage } from '@/components/FocusBuddyMascot';
import { clearClientCache } from '@/lib/client-cache';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'STUDENT' | 'PARENT'>('STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          familyName: role === 'STUDENT' ? familyName : undefined,
          joinCode: role === 'PARENT' ? joinCode : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429 && !data.error) {
          setError(
            'Terlalu sering mencoba. Tunggu beberapa menit lalu coba lagi.'
          );
        } else {
          setError(data.error ?? 'Pendaftaran gagal');
        }
        return;
      }
      clearClientCache();
      router.replace(role === 'STUDENT' ? '/student' : '/parent');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 sm:py-12 bg-[#F7F9FC] bg-dot-grid">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Branding & 3D Mascot Panel (matches /login 2-column layout) */}
        <div className="lg:col-span-5 rounded-[26px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_6px_0_#1E3A5F] p-6 sm:p-7 text-white flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="font-display font-semibold text-xl tracking-tight text-white"
            >
              FokusKeluarga
            </Link>
          </div>

          <div className="flex flex-col items-center text-center space-y-3">
            <Mascot3DStage
              size={236}
              priority
              darkSurface
              withGlow
              className="w-[210px] sm:w-[236px] h-auto mx-auto"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E2E3B] border border-slate-600 text-[11px] font-bold text-slate-100">
              <span>Kancil &amp; Semut • Cerdik Fokus, Tekun Bersama</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xs">
              {role === 'STUDENT'
                ? 'Mulai ruang belajarmu sendiri dengan timer fokus, pemecah tugas kecil, dan dukungan keluarga real-time.'
                : 'Dampingi belajar anak tanpa memotong konsentrasinya—pantau status fokus dan kirim apresiasi hangat.'}
            </p>
          </div>

          <div className="space-y-2">
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 px-3 py-2 flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-blue-300 shrink-0" />
              <p className="text-xs font-medium text-slate-200">
                {role === 'STUDENT'
                  ? 'Otomatis dapat 6 karakter Kode Gabung untuk orang tua.'
                  : 'Hubungkan akun cukup dengan Kode Gabung keluarga anak.'}
              </p>
            </div>
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 px-3 py-2 flex items-center gap-2.5">
              {role === 'STUDENT' ? (
                <Clock className="h-4 w-4 text-amber-300 shrink-0" />
              ) : (
                <BellRing className="h-4 w-4 text-amber-300 shrink-0" />
              )}
              <p className="text-xs font-medium text-slate-200">
                {role === 'STUDENT'
                  ? 'Kokpit fokus, pemecah tugas kecil, & Antrean Jeda aman.'
                  : 'Pantau status fokus & titipkan suruhan ke Antrean Jeda.'}
              </p>
            </div>
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 px-3 py-2 flex items-center gap-2.5">
              <Gift className="h-4 w-4 text-emerald-300 shrink-0" />
              <p className="text-xs font-medium text-slate-200">
                {role === 'STUDENT'
                  ? 'Kumpulkan poin konsistensi & tukar hadiah keluarga.'
                  : 'Kirim semangat cepat & setujui klaim hadiah anak.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Registration Form Panel */}
        <div className="lg:col-span-7 flex flex-col">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[26px] border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-center"
          >
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
                Buat Akun Baru
              </h1>
              <p className="text-sm text-slate-600">
                Pilih peranmu untuk terhubung dalam Ruang Keluarga.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200/70 text-red-700 text-xs sm:text-sm font-semibold px-4 py-3 flex items-start gap-2.5"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Peran
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`py-2.5 rounded-2xl text-sm font-bold transition cursor-pointer ${
                    role === 'STUDENT'
                      ? 'bg-blue-600 text-white shadow-[0_3px_0_#1E40AF]'
                      : 'bg-[#F7F9FC] text-slate-600 border-2 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Pelajar
                </button>
                <button
                  type="button"
                  onClick={() => setRole('PARENT')}
                  className={`py-2.5 rounded-2xl text-sm font-bold transition cursor-pointer ${
                    role === 'PARENT'
                      ? 'bg-blue-600 text-white shadow-[0_3px_0_#1E40AF]'
                      : 'bg-[#F7F9FC] text-slate-600 border-2 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Orang Tua
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                autoComplete="name"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  role === 'STUDENT' ? 'Misal: Raka Pratama' : 'Misal: Ibu Sari'
                }
                className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            </div>

            {role === 'STUDENT' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nama Ruang Keluarga (opsional)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="Misal: Keluarga Pratama"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Kode Gabung 6 karakter dibuat otomatis untuk dibagikan ke
                  orang tua.
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kode Gabung Keluarga (opsional, bisa diisi nanti)
                </label>
                <input
                  type="text"
                  autoComplete="off"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Misal: FOKUS1"
                  maxLength={12}
                  className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-mono font-bold uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-3 text-sm shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
            </button>

            <p className="text-center text-sm text-slate-600 pt-1">
              Sudah punya akun?{' '}
              <Link
                href="/login"
                className="font-bold text-[#2563EB] hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
