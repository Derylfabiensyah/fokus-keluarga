'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Sparkles } from 'lucide-react';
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

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword('demo1234');
    setError(null);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#FFFDF7]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-2">
            <FocusBuddyMascot size={72} darkBg={false} />
          </Link>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Masuk ke FokusKeluarga
          </h1>
          <p className="text-sm font-semibold text-slate-500 mt-1">
            Lanjutkan sesi fokus atau pantau aktivitas keluarga.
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold py-3 text-sm shadow-[0_4px_0_#0284c7] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </button>

          <p className="text-center text-xs font-semibold text-slate-600">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-extrabold text-sky-600 hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </form>

        <div className="rounded-[22px] bg-sky-50 border-2 border-sky-200 shadow-[0_4px_0_#bae6fd] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-800 uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Akun Demo untuk Juri &amp; Pengujian
          </div>
          <p className="text-xs font-semibold text-sky-900">
            Klik tombol di bawah untuk mengisi email &amp; sandi demo (
            <code className="font-mono font-bold">demo1234</code>):
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo('pelajar@demo.id')}
              className="rounded-xl bg-white border-2 border-sky-200 px-3 py-2 text-xs font-extrabold text-sky-700 hover:bg-sky-100/60 transition cursor-pointer"
            >
              Isi Akun Pelajar
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ortu@demo.id')}
              className="rounded-xl bg-white border-2 border-purple-200 px-3 py-2 text-xs font-extrabold text-purple-700 hover:bg-purple-100/60 transition cursor-pointer"
            >
              Isi Akun Orang Tua
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
