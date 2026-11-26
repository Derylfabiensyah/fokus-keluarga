'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Gagal masuk');
        return;
      }
      router.push(data.user.role === 'STUDENT' ? '/student' : '/parent');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#D5DAE1]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-2">
            <FocusBuddyMascot size={72} darkBg={false} />
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#162221]">
            Masuk ke FokusKeluarga
          </h1>
          <p className="text-sm font-semibold text-[#52636E] mt-1">
            Lanjutkan sesi fokus atau pantau aktivitas keluarga.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[24px] border-2 border-[#9BB4D0] shadow-[0_6px_0_#9BB4D0] p-6 space-y-4"
        >
          {error && (
            <div className="rounded-2xl bg-[#EEF1F6] border-2 border-[#52636E] text-[#162221] text-xs font-bold px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-[#162221] mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3.5 py-2.5 text-sm font-semibold text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#162221] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-2xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3.5 py-2.5 text-sm font-semibold text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white font-extrabold py-3 text-sm shadow-[0_4px_0_#2E3B3C] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </button>

          <p className="text-center text-xs font-semibold text-[#52636E]">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-extrabold text-[#658ABB] hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
