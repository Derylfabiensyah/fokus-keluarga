'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  Gift,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitCredentials(loginEmail: string, loginPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Gagal masuk. Periksa kembali email dan password.');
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitCredentials(email, password);
  }

  async function handleOneClickDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword('demo1234');
    await submitCredentials(demoEmail, 'demo1234');
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 sm:py-12 bg-[#F7F9FC] bg-dot-grid">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Branding & Benefit Panel */}
        <div className="lg:col-span-5 rounded-[26px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_6px_0_#1E3A5F] p-6 sm:p-7 text-white flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Link href="/" className="inline-flex items-center gap-3">
                <FocusBuddyMascot size={56} darkBg />
                <div>
                  <span className="font-display font-semibold text-xl tracking-tight text-white block">
                    FokusKeluarga
                  </span>
                  <span className="text-[11px] font-bold text-blue-300">
                    Kancil Fokus • Teman Belajar
                  </span>
                </div>
              </Link>
            </div>

            <h2 className="font-display font-semibold text-2xl leading-snug text-white">
              Belajar tenang, orang tua tetap terinformasi.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Masuk ke ruang keluarga untuk menjalankan timer fokus, mengelola
              antrean jeda, atau mengirim semangat harian.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 p-3 flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#2563EB]/20 text-blue-300 flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-200">
                Status timer tersinkron otomatis ke dashboard Orang Tua.
              </p>
            </div>
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 p-3 flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#F59E0B]/20 text-amber-300 flex items-center justify-center shrink-0">
                <BellRing className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-200">
                Titipan suruhan aman menunggu di Antrean Jeda.
              </p>
            </div>
            <div className="rounded-xl bg-[#1E2E3B] border border-slate-700 p-3 flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#10B981]/20 text-emerald-300 flex items-center justify-center shrink-0">
                <Gift className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-200">
                Kumpulkan poin &amp; streak untuk ditukar di Toko Hadiah.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[26px] border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-center"
          >
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
                Masuk ke Akun
              </h1>
              <p className="text-sm text-slate-600">
                Lanjutkan sesi fokusmu atau pantau aktivitas belajar keluarga.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-red-50 border-2 border-red-300 text-red-700 text-xs sm:text-sm font-semibold px-4 py-3 flex items-start gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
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
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-3 text-sm shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Memproses...' : 'Masuk Sekarang'}
            </button>

            <p className="text-center text-sm text-slate-600 pt-1">
              Belum punya akun?{' '}
              <Link
                href="/register"
                className="font-bold text-[#2563EB] hover:underline"
              >
                Daftar di sini
              </Link>
            </p>
          </form>

          {/* 1-Click Quick Demo Login Card for Evaluators */}
          <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                Uji Cepat Juri (Masuk 1 Klik)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#065F46] bg-[#D1FAE5] border border-[#10B981] px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3" />
                Siap Demo
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleOneClickDemo('pelajar@demo.id')}
                className="rounded-xl bg-[#DBEAFE] hover:bg-blue-200 border border-blue-300 px-3 py-2.5 text-xs font-bold text-[#1E40AF] transition cursor-pointer disabled:opacity-60"
              >
                Masuk Demo Pelajar (Raka)
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleOneClickDemo('ortu@demo.id')}
                className="rounded-xl bg-amber-100 hover:bg-amber-200 border border-[#F59E0B] px-3 py-2.5 text-xs font-bold text-amber-800 transition cursor-pointer disabled:opacity-60"
              >
                Masuk Demo Orang Tua (Ibu Sari)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
