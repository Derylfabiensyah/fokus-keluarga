'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, LogIn, Sparkles } from 'lucide-react';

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
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-blue-600 font-bold text-lg"
          >
            <Clock className="h-6 w-6" />
            FokusKeluarga
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Masuk ke Akunmu
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Lanjutkan sesi belajar atau pantau aktivitas keluarga.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white font-semibold py-2.5 text-sm hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Memproses...' : 'Masuk'}
          </button>

          <p className="text-center text-sm text-slate-600">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-semibold text-blue-600 hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </form>

        <div className="rounded-2xl bg-blue-50/80 border border-blue-200 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800 uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            Akun Demo untuk Juri &amp; Pengujian
          </div>
          <p className="text-xs text-blue-900">
            Klik salah satu tombol di bawah untuk mengisi email &amp; sandi
            demo (<code className="font-mono">demo1234</code>):
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('pelajar@demo.id')}
              className="rounded-xl bg-white border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100/60 transition cursor-pointer"
            >
              Isi Akun Pelajar
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ortu@demo.id')}
              className="rounded-xl bg-white border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100/60 transition cursor-pointer"
            >
              Isi Akun Orang Tua
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
