'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  LogOut,
  Flame,
  Trophy,
  Heart,
  Trash2,
  CheckCircle2,
  KeyRound,
  Users,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import { ParentErrandForm } from '@/components/ParentErrandForm';
import type { ErrandItem } from '@/components/UrgentBanner';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';

type ParentStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  needsFamilyJoin?: boolean;
  familyId: string | null;
  familyName?: string;
  joinCode: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'AVAILABLE' | 'OFFLINE';
  activeSession: {
    id: string;
    status: 'ACTIVE' | 'PAUSED';
    endsAt: string;
    remainingSeconds: number;
    task?: { id: string; title: string } | null;
  } | null;
  queuedErrands: ErrandItem[];
  doneErrands: ErrandItem[];
  missedErrands?: ErrandItem[];
  points: number;
  streak: number;
  todayFocusMinutes: number;
  recentAppreciations: Array<{
    id: string;
    message: string;
    createdAt: string;
  }>;
};

const STATUS_BADGE: Record<
  ParentStatusResponse['derivedStatus'],
  { label: string; badgeClass: string; helper: string }
> = {
  FOCUSING: {
    label: 'Sedang Fokus Belajar',
    badgeClass: 'bg-blue-600 text-white',
    helper: 'Sebisa mungkin hindari menyela langsung; titipkan ke Antrean Jeda.',
  },
  PAUSED: {
    label: 'Dijeda (Urusan Mendesak)',
    badgeClass: 'bg-amber-500 text-white',
    helper: 'Anak menjeda sesi fokus sementara untuk menangani urusan mendesak.',
  },
  AVAILABLE: {
    label: 'Tersedia / Sedang Jeda',
    badgeClass: 'bg-emerald-600 text-white',
    helper: 'Anak sedang tidak dalam sesi fokus dan siap mengerjakan antrean.',
  },
  OFFLINE: {
    label: 'Offline',
    badgeClass: 'bg-slate-500 text-white',
    helper: 'Belum ada aktivitas fokus dalam 5 menit terakhir.',
  },
};

const QUICK_APPRECIATIONS = [
  'Mantap, teruskan fokusmu!',
  'Terima kasih sudah membantu di rumah!',
  'Bangga sama konsistensimu hari ini!',
];

export default function ParentDashboardPage() {
  const router = useRouter();
  const [statusData, setStatusData] = useState<ParentStatusResponse | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/family/status');
      if (statusRes.status === 401) {
        router.replace('/login');
        return;
      }
      if (statusRes.ok) {
        const json: ParentStatusResponse = await statusRes.json();
        if (json.viewerRole && json.viewerRole !== 'PARENT') {
          router.replace('/student');
          return;
        }
        setStatusData(json);
        setSyncVersion((v) => v + 1);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  async function handleJoinFamily(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/family/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode: joinCodeInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Kode keluarga tidak valid');
        return;
      }
      await loadAll();
      showToast('Berhasil terhubung ke Ruang Keluarga!');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateErrand(data: {
    title: string;
    note: string;
    priority: 'NORMAL' | 'URGENT';
    penaltyPoints: number;
  }) {
    setBusy(true);
    try {
      const res = await fetch('/api/errands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok && json.errand) {
        setStatusData((prev) =>
          prev
            ? { ...prev, queuedErrands: [json.errand, ...prev.queuedErrands] }
            : prev
        );
        showToast(
          data.priority === 'URGENT'
            ? 'Peringatan mendesak dikirim ke layar anak!'
            : 'Suruhan dimasukkan ke Antrean Jeda.'
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleMissErrand(errandId: string, penaltyPoints: number) {
    setBusy(true);
    try {
      const res = await fetch(`/api/errands/${errandId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MISS' }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatusData((prev) => {
          if (!prev) return prev;
          const missedItem = prev.queuedErrands.find((e) => e.id === errandId);
          return {
            ...prev,
            queuedErrands: prev.queuedErrands.filter((e) => e.id !== errandId),
            missedErrands: missedItem
              ? [{ ...missedItem, status: 'MISSED' as const }, ...(prev.missedErrands ?? [])].slice(0, 6)
              : prev.missedErrands,
            points: typeof json.points === 'number' ? json.points : prev.points,
          };
        });
        showToast(
          `Suruhan ditandai tidak dikerjakan (-${penaltyPoints} poin anak).`
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteErrand(errandId: string) {
    const prevErrands = statusData?.queuedErrands ?? [];
    setStatusData((prev) =>
      prev
        ? { ...prev, queuedErrands: prev.queuedErrands.filter((e) => e.id !== errandId) }
        : prev
    );
    const res = await fetch(`/api/errands/${errandId}`, { method: 'DELETE' });
    if (!res.ok) {
      setStatusData((prev) =>
        prev ? { ...prev, queuedErrands: prevErrands } : prev
      );
    }
  }

  async function handleSendAppreciation(message: string) {
    if (!message.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/appreciations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message.trim() }),
      });
      const json = await res.json();
      if (res.ok) {
        setCustomMessage('');
        if (json.appreciation) {
          setStatusData((prev) =>
            prev
              ? {
                  ...prev,
                  recentAppreciations: [
                    json.appreciation,
                    ...prev.recentAppreciations,
                  ].slice(0, 5),
                }
              : prev
          );
        }
        showToast('Apresiasi terkirim ke layar anak!');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  if (loading || !statusData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Memuat pantauan orang tua...
      </div>
    );
  }

  if (statusData.needsFamilyJoin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-blue-600 font-bold">
            <KeyRound className="h-5 w-5" />
            Hubungkan ke Ruang Keluarga
          </div>
          <p className="text-sm text-slate-600">
            Masukkan 6 karakter Kode Gabung dari akun Pelajar (untuk demo,
            gunakan kode <code className="font-mono font-bold">FOKUS1</code>).
          </p>
          {toast && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2">
              {toast}
            </div>
          )}
          <form onSubmit={handleJoinFamily} className="space-y-3">
            <input
              type="text"
              required
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              placeholder="Contoh: FOKUS1"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Gabung Sekarang
            </button>
          </form>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-xs text-slate-500 hover:underline cursor-pointer"
          >
            Keluar akun
          </button>
        </div>
      </div>
    );
  }

  const badge = STATUS_BADGE[statusData.derivedStatus];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm sm:text-base">
                Dashboard Orang Tua
              </h1>
              <p className="text-xs text-slate-500">
                {statusData.familyName ?? 'Ruang Keluarga'} • Kode:{' '}
                <span className="font-mono font-semibold">{statusData.joinCode}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {toast && (
          <div className="rounded-xl bg-slate-900 text-white text-sm px-4 py-3 shadow-md">
            {toast}
          </div>
        )}

        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status Real-Time: {statusData.studentName}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold ${badge.badgeClass}`}
              >
                <Clock className="h-4 w-4" />
                {badge.label}
              </span>
              {statusData.derivedStatus === 'FOCUSING' &&
                statusData.activeSession && (
                  <span className="text-sm font-semibold text-slate-700">
                    Selesai pukul{' '}
                    {new Date(statusData.activeSession.endsAt).toLocaleTimeString(
                      'id-ID',
                      { hour: '2-digit', minute: '2-digit' }
                    )}
                    {statusData.activeSession.task
                      ? ` (${statusData.activeSession.task.title})`
                      : ''}
                  </span>
                )}
            </div>
            <p className="text-xs text-slate-600">{badge.helper}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2 text-center">
              <p className="text-xs text-blue-700 font-medium">Fokus Hari Ini</p>
              <p className="text-base font-bold text-blue-900">
                {statusData.todayFocusMinutes} mnt
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-center">
              <p className="text-xs text-amber-700 font-medium flex items-center gap-1 justify-center">
                <Trophy className="h-3 w-3" /> Poin
              </p>
              <p className="text-base font-bold text-amber-900">
                {statusData.points}
              </p>
            </div>
            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3.5 py-2 text-center">
              <p className="text-xs text-orange-700 font-medium flex items-center gap-1 justify-center">
                <Flame className="h-3 w-3" /> Streak
              </p>
              <p className="text-base font-bold text-orange-900">
                {statusData.streak} hr
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <ParentErrandForm
              studentIsFocusing={statusData.derivedStatus === 'FOCUSING'}
              busy={busy}
              onSubmit={handleCreateErrand}
            />

            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500" />
                <h2 className="font-bold text-slate-900">
                  Kirim Apresiasi ke Anak
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_APPRECIATIONS.map((msg) => (
                  <button
                    key={msg}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSendAppreciation(msg)}
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                  >
                    {msg}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendAppreciation(customMessage);
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Tulis pesan apresiasi singkat..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                >
                  Kirim
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
              <h2 className="font-bold text-slate-900">
                Antrean Suruhan Menunggu ({statusData.queuedErrands.length})
              </h2>
              {statusData.queuedErrands.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Tidak ada suruhan yang menunggu saat ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {statusData.queuedErrands.map((errand) => {
                    const penalty = errand.penaltyPoints ?? 10;
                    return (
                      <div
                        key={errand.id}
                        className="rounded-xl border border-slate-200 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  errand.priority === 'URGENT'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {errand.priority === 'URGENT'
                                  ? 'Mendesak'
                                  : 'Antrean Jeda'}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
                                Penalti: -{penalty} poin
                              </span>
                            </div>
                            <p className="font-semibold text-sm text-slate-900 mt-1">
                              {errand.title}
                            </p>
                            {errand.note && (
                              <p className="text-xs text-slate-600 mt-0.5">
                                {errand.note}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label="Batalkan suruhan"
                            disabled={busy}
                            onClick={() => void handleDeleteErrand(errand.id)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleMissErrand(errand.id, penalty)}
                          className="w-full rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 py-1.5 text-xs font-semibold transition cursor-pointer"
                        >
                          Tidak Dikerjakan (Kurangi {penalty} Poin)
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
              <h2 className="font-bold text-slate-900">
                Riwayat Suruhan Selesai &amp; Terlewat
              </h2>
              {statusData.doneErrands.length === 0 &&
              (!statusData.missedErrands ||
                statusData.missedErrands.length === 0) ? (
                <p className="text-xs text-slate-500">
                  Belum ada riwayat suruhan.
                </p>
              ) : (
                <div className="space-y-2">
                  {statusData.doneErrands.map((errand) => (
                    <div
                      key={errand.id}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="line-through">{errand.title}</span>
                    </div>
                  ))}
                  {(statusData.missedErrands ?? []).map((errand) => (
                    <div
                      key={errand.id}
                      className="flex items-center justify-between gap-2 text-sm text-rose-700"
                    >
                      <span className="line-through">{errand.title}</span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100">
                        Terlewat (-{errand.penaltyPoints ?? 10} poin)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <FamilyRewardsCard
              role="PARENT"
              studentPoints={statusData.points}
              refreshTrigger={syncVersion}
              onAfterChange={(msg) => {
                if (msg) showToast(msg);
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
