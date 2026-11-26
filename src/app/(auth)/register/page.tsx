'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, UserPlus } from 'lucide-react';
import { BrandMascot2D } from '@/components/FocusBuddyMascot';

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
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Pendaftaran gagal');
        return;
      }
      router.push(role === 'STUDENT' ? '/student' : '/parent');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#F7F9FC] bg-dot-grid">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
            <BrandMascot2D size={36} />
            <span className="font-display font-semibold text-xl text-slate-900">
              FokusKeluarga
            </span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            Buat Akun Baru
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pilih peranmu untuk terhubung dalam Ruang Keluarga.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[24px] border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border-2 border-red-300 text-red-700 text-xs font-semibold px-3.5 py-2.5 flex items-start gap-2"
            >
              <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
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
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === 'STUDENT' ? 'Misal: Raka Pratama' : 'Misal: Ibu Sari'}
              className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          {role === 'STUDENT' ? (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Ruang Keluarga (opsional)
              </label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="Misal: Keluarga Pratama"
                className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
              <p className="text-xs text-slate-500 mt-1">
                Kode Gabung 6 karakter dibuat otomatis untuk dibagikan ke orang
                tua.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kode Gabung Keluarga (opsional, bisa diisi nanti)
              </label>
              <input
                type="text"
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

          <p className="text-center text-sm text-slate-600">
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
  );
}
