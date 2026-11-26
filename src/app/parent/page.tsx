'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Heart,
  Trash2,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import { ParentErrandForm } from '@/components/ParentErrandForm';
import type { ErrandItem } from '@/components/UrgentBanner';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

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
    label: 'SEDANG FOKUS BELAJAR',
    badgeClass: 'bg-sky-500 text-white',
    helper: 'Sebaiknya titipkan suruhan ke Antrean Jeda agar tidak memotong fokus.',
  },
  PAUSED: {
    label: 'DIJEDA (URUSAN MENDESAK)',
    badgeClass: 'bg-amber-500 text-white',
    helper: 'Anak menjeda sesi fokus sementara untuk menangani urusan mendesak.',
  },
  AVAILABLE: {
    label: 'TERSEDIA / SEDANG JEDA',
    badgeClass: 'bg-emerald-500 text-white',
    helper: 'Anak sedang tidak dalam sesi fokus dan siap mengerjakan antrean.',
  },
  OFFLINE: {
    label: 'OFFLINE',
    badgeClass: 'bg-slate-600 text-slate-200',
    helper: 'Belum ada aktivitas fokus dalam 5 menit terakhir.',
  },
};

const QUICK_APPRECIATIONS = [
  'Mantap, teruskan fokusmu!',
  'Terima kasih sudah membantu!',
  'Bangga sama konsistensimu!',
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
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7] text-sm font-bold text-slate-500">
        Memuat pantauan orang tua...
      </div>
    );
  }

  if (statusData.needsFamilyJoin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#FFFDF7]">
        <div className="w-full max-w-md bg-white rounded-[24px] border-2 border-purple-200 shadow-[0_6px_0_#ddd6fe] p-6 space-y-4">
          <div className="flex items-center gap-2 text-violet-700 font-display font-bold text-lg">
            <KeyRound className="h-5 w-5" />
            Hubungkan ke Ruang Keluarga
          </div>
          <p className="text-sm font-semibold text-slate-600">
            Masukkan 6 karakter Kode Gabung dari akun Pelajar (untuk demo,
            gunakan kode <code className="font-mono font-extrabold text-violet-700">FOKUS1</code>).
          </p>
          {toast && (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5">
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
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-violet-600 hover:bg-violet-500 text-white py-3 text-sm font-extrabold shadow-[0_4px_0_#5b21b6] active:translate-y-0.5 cursor-pointer"
            >
              Gabung Sekarang
            </button>
          </form>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-xs font-bold text-slate-500 hover:underline cursor-pointer"
          >
            Keluar akun
          </button>
        </div>
      </div>
    );
  }

  const badge = STATUS_BADGE[statusData.derivedStatus];

  return (
    <div className="min-h-screen bg-[#FFFDF7] pb-12">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Floating Pill Top Bar */}
        <header className="rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-full bg-violet-600 text-white flex items-center justify-center font-display font-bold text-base shadow-[0_3px_0_#5b21b6]">
              FK
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display font-bold text-slate-900 text-base sm:text-lg">
                FokusKeluarga — Orang Tua
              </span>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-purple-100 text-purple-800">
                {statusData.familyName ?? 'Ruang Keluarga'} • {statusData.joinCode}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-100 text-xs font-extrabold cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </header>

        {toast && (
          <div className="rounded-2xl bg-slate-900 border-2 border-sky-400 text-white text-sm font-bold px-4 py-3 shadow-[0_4px_0_#38bdf8]">
            {toast}
          </div>
        )}

        {/* Full-Width Dark Navy Live Monitor Hero */}
        <section className="rounded-[24px] bg-slate-900 border-2 border-sky-400 shadow-[0_6px_0_#38bdf8] p-5 sm:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <FocusBuddyMascot size={60} darkBg />
            <div className="space-y-1.5">
              <span
                className={`inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${badge.badgeClass}`}
              >
                {badge.label}
              </span>
              <h1 className="font-display font-bold text-lg sm:text-xl text-white">
                {statusData.studentName}
                {statusData.derivedStatus === 'FOCUSING' &&
                statusData.activeSession?.task
                  ? ` sedang mengerjakan ${statusData.activeSession.task.title}`
                  : ''}
              </h1>
              <p className="text-xs font-semibold text-slate-300">
                {statusData.derivedStatus === 'FOCUSING' &&
                statusData.activeSession
                  ? `Selesai pukul ${new Date(
                      statusData.activeSession.endsAt
                    ).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })} WIB • `
                  : ''}
                {badge.helper}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-center">
              <p className="text-[11px] font-extrabold text-slate-400">
                Fokus Hari Ini
              </p>
              <p className="font-display text-xl font-bold text-sky-400">
                {statusData.todayFocusMinutes} mnt
              </p>
            </div>
            <div className="rounded-2xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-center">
              <p className="text-[11px] font-extrabold text-slate-400">
                Poin Anak
              </p>
              <p className="font-display text-xl font-bold text-amber-400">
                {statusData.points}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-center">
              <p className="text-[11px] font-extrabold text-slate-400">
                Streak
              </p>
              <p className="font-display text-xl font-bold text-orange-400">
                {statusData.streak} Hr
              </p>
            </div>
          </div>
        </section>

        {/* 3-Column Board */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Column 1: Create New Errand */}
          <div>
            <ParentErrandForm
              studentIsFocusing={statusData.derivedStatus === 'FOCUSING'}
              busy={busy}
              onSubmit={handleCreateErrand}
            />
          </div>

          {/* Column 2: Queued Errands & Penalty + Quick Cheer + History */}
          <div className="space-y-5">
            <div className="rounded-[22px] bg-white border-2 border-orange-200 shadow-[0_5px_0_#fed7aa] p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-slate-900 text-base">
                  Antrean &amp; Penalti
                </h2>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800">
                  {statusData.queuedErrands.length} Menunggu
                </span>
              </div>

              {statusData.queuedErrands.length === 0 ? (
                <p className="text-xs font-semibold text-slate-500 py-2">
                  Tidak ada suruhan yang menunggu saat ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {statusData.queuedErrands.map((errand) => {
                    const penalty = errand.penaltyPoints ?? 10;
                    return (
                      <div
                        key={errand.id}
                        className="rounded-2xl bg-amber-50/70 border-2 border-amber-200 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                  errand.priority === 'URGENT'
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {errand.priority === 'URGENT'
                                  ? 'Mendesak'
                                  : 'Antrean Jeda'}
                              </span>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                PENALTI -{penalty} POIN
                              </span>
                            </div>
                            <p className="font-extrabold text-sm text-slate-900 mt-1.5">
                              {errand.title}
                            </p>
                            {errand.note && (
                              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                                {errand.note}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label="Batalkan suruhan"
                            disabled={busy}
                            onClick={() => void handleDeleteErrand(errand.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleMissErrand(errand.id, penalty)}
                          className="w-full rounded-xl bg-rose-500 hover:bg-rose-600 text-white py-2 text-xs font-extrabold shadow-[0_3px_0_#be123c] active:translate-y-0.5 transition cursor-pointer"
                        >
                          Tidak Dikerjakan (-{penalty} Poin)
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-[22px] bg-rose-50 border-2 border-rose-200 shadow-[0_5px_0_#fecdd3] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                <h2 className="font-display font-bold text-rose-950 text-base">
                  Kirim Semangat Cepat
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_APPRECIATIONS.map((msg) => (
                  <button
                    key={msg}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSendAppreciation(msg)}
                    className="rounded-full bg-white border-2 border-rose-200 px-3 py-1 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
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
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Tulis pesan singkat..."
                  className="flex-1 rounded-xl border-2 border-rose-200 bg-white px-3 py-2 text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold shadow-[0_3px_0_#be123c] active:translate-y-0.5 cursor-pointer"
                >
                  Kirim
                </button>
              </form>
            </div>

            {(statusData.doneErrands.length > 0 ||
              (statusData.missedErrands && statusData.missedErrands.length > 0)) && (
              <div className="rounded-[22px] bg-white border-2 border-slate-200 p-4 space-y-2">
                <h3 className="font-display font-bold text-slate-800 text-sm">
                  Riwayat Singkat
                </h3>
                <div className="space-y-1.5">
                  {statusData.doneErrands.slice(0, 3).map((errand) => (
                    <div
                      key={errand.id}
                      className="flex items-center gap-2 text-xs font-semibold text-slate-600"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="line-through">{errand.title}</span>
                    </div>
                  ))}
                  {(statusData.missedErrands ?? []).slice(0, 3).map((errand) => (
                    <div
                      key={errand.id}
                      className="flex items-center justify-between gap-2 text-xs font-bold text-rose-700"
                    >
                      <span className="line-through">{errand.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-100">
                        -{errand.penaltyPoints ?? 10} poin
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Column 3: Rewards Approval */}
          <div>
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
      </div>
    </div>
  );
}
