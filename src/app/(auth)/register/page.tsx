'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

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
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#FFFDF7]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-2">
            <FocusBuddyMascot size={68} darkBg={false} />
          </Link>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Buat Akun Baru
          </h1>
          <p className="text-sm font-semibold text-slate-500 mt-1">
            Pilih peranmu untuk terhubung dalam Ruang Keluarga.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[24px] border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 space-y-4"
        >
          {error && (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Peran
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('STUDENT')}
                className={`py-2.5 rounded-2xl text-sm font-extrabold transition cursor-pointer ${
                  role === 'STUDENT'
                    ? 'bg-sky-500 text-white shadow-[0_3px_0_#0284c7]'
                    : 'bg-slate-100 text-slate-700 border-2 border-slate-200 hover:bg-slate-200'
                }`}
              >
                Pelajar
              </button>
              <button
                type="button"
                onClick={() => setRole('PARENT')}
                className={`py-2.5 rounded-2xl text-sm font-extrabold transition cursor-pointer ${
                  role === 'PARENT'
                    ? 'bg-violet-600 text-white shadow-[0_3px_0_#5b21b6]'
                    : 'bg-slate-100 text-slate-700 border-2 border-slate-200 hover:bg-slate-200'
                }`}
              >
                Orang Tua
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === 'STUDENT' ? 'Misal: Raka Pratama' : 'Misal: Ibu Sari'}
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {role === 'STUDENT' ? (
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Nama Ruang Keluarga (opsional)
              </label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="Misal: Keluarga Pratama"
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
              <p className="text-[11px] font-semibold text-slate-500 mt-1">
                Kode Gabung 6 karakter dibuat otomatis untuk dibagikan ke orang
                tua.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Kode Gabung Keluarga (opsional, bisa diisi nanti)
              </label>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Misal: FOKUS1"
                maxLength={12}
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold py-3 text-sm shadow-[0_4px_0_#047857] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>

          <p className="text-center text-xs font-semibold text-slate-600">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-extrabold text-sky-600 hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
