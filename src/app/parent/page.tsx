'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster, toast as sonnerToast } from 'sonner';
import {
  AlertCircle,
  Heart,
  Trash2,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import { ParentErrandForm } from '@/components/ParentErrandForm';
import type { ErrandItem } from '@/components/UrgentBanner';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';
import {
  BrandMascot2D,
  FocusBuddyMascot,
  Mascot3DStage,
} from '@/components/FocusBuddyMascot';
import { LogoutButton } from '@/components/LogoutButton';
import { WeeklyFocusCard, type WeeklyFocusPoint } from '@/components/WeeklyFocusCard';
import { ParentSkeleton } from '@/components/DashboardSkeletons';
import {
  CACHE_KEYS,
  clearClientCache,
  getCached,
  setCached,
} from '@/lib/client-cache';

type ParentStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  viewerName?: string;
  needsFamilyJoin?: boolean;
  familyId: string | null;
  familyName?: string;
  joinCode: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'REWARD_ACTIVE' | 'AVAILABLE' | 'OFFLINE';
  activeSession: {
    id: string;
    status: 'ACTIVE' | 'PAUSED';
    endsAt: string;
    remainingSeconds: number;
    task?: { id: string; title: string } | null;
  } | null;
  activeRewardClaim?: {
    id: string;
    rewardTitle: string;
    durationMinutes: number | null;
    startedAt: string | null;
    endsAt: string | null;
    status: 'ACTIVE';
  } | null;
  queuedErrands: ErrandItem[];
  doneErrands: ErrandItem[];
  missedErrands?: ErrandItem[];
  points: number;
  streak: number;
  todayFocusMinutes: number;
  weeklyFocus?: WeeklyFocusPoint[];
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
    badgeClass: 'bg-blue-500/25 text-blue-200',
    helper: 'Sebaiknya titipkan suruhan ke Antrean Jeda agar tidak memotong fokus.',
  },
  PAUSED: {
    label: 'DIJEDA (URUSAN MENDESAK)',
    badgeClass: 'bg-amber-500/20 text-amber-300',
    helper: 'Anak menjeda sesi fokus sementara untuk menangani urusan mendesak.',
  },
  REWARD_ACTIVE: {
    label: 'SEDANG PAKAI HADIAH',
    badgeClass: 'bg-amber-500/20 text-amber-300',
    helper: 'Anak sedang menikmati waktu hadiah. Komunikasi & suruhan berjalan normal.',
  },
  AVAILABLE: {
    label: 'TERSEDIA / SEDANG JEDA',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
    helper: 'Anak sedang tidak dalam sesi fokus dan siap mengerjakan antrean.',
  },
  OFFLINE: {
    label: 'OFFLINE',
    badgeClass: 'bg-slate-700/80 text-slate-300',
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
  const [statusData, setStatusData] = useState<ParentStatusResponse | null>(() => {
    const cached = getCached<ParentStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole === 'PARENT' ? cached : null;
  });
  const [syncVersion, setSyncVersion] = useState(0);
  const [loading, setLoading] = useState(() => {
    const cached = getCached<ParentStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole !== 'PARENT';
  });
  const [busy, setBusy] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const prevStatusRef = useRef<{
    status: ParentStatusResponse['derivedStatus'];
    todayFocusMinutes: number;
  } | null>(null);
  const sendQuickCheerRef = useRef<(() => void) | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/family/status');
      if (statusRes.status === 401) {
        clearClientCache();
        router.replace('/login');
        return;
      }
      if (statusRes.ok) {
        const json: ParentStatusResponse = await statusRes.json();
        if (json.viewerRole && json.viewerRole !== 'PARENT') {
          router.replace('/student');
          return;
        }
        setCached(CACHE_KEYS.STATUS, json);
        const prev = prevStatusRef.current;
        if (prev?.status === 'FOCUSING' && json.derivedStatus === 'AVAILABLE') {
          const mins = Math.max(
            0,
            json.todayFocusMinutes - prev.todayFocusMinutes
          );
          const childName = json.studentName ?? 'Anak';
          sonnerToast.success(
            mins > 0
              ? `${childName} selesai ${mins}m fokus!`
              : `${childName} selesai sesi fokus!`,
            {
              duration: 6000,
              description:
                'Antrean jeda sudah bisa dikerjakan — kirim apresiasi sekarang?',
              action: {
                label: 'Kirim Apresiasi',
                onClick: () => {
                  sendQuickCheerRef.current?.();
                },
              },
            }
          );
        }
        prevStatusRef.current = {
          status: json.derivedStatus,
          todayFocusMinutes: json.todayFocusMinutes,
        };
        setNowMs(Date.now());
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

  const shouldTickMonitor =
    statusData?.derivedStatus === 'FOCUSING' ||
    statusData?.derivedStatus === 'REWARD_ACTIVE';

  useEffect(() => {
    if (!shouldTickMonitor) return;
    const tImmediate = window.setTimeout(() => setNowMs(Date.now()), 0);
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => {
      window.clearTimeout(tImmediate);
      window.clearInterval(id);
    };
  }, [shouldTickMonitor]);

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
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error ?? 'Kode keluarga tidak valid');
        return;
      }
      await loadAll();
      showToast('Berhasil terhubung ke Ruang Keluarga!');
    } catch {
      showToast('Tidak dapat terhubung ke server.');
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
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error ?? 'Gagal mengirim suruhan.');
        return;
      }
      if (json.errand) {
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
    } catch {
      showToast('Tidak dapat terhubung ke server.');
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
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error ?? 'Gagal memproses suruhan.');
        return;
      }
      setStatusData((prev) => {
        if (!prev) return prev;
        const missedItem = prev.queuedErrands.find((e) => e.id === errandId);
        return {
          ...prev,
          queuedErrands: prev.queuedErrands.filter((e) => e.id !== errandId),
          missedErrands: missedItem
            ? [
                { ...missedItem, status: 'MISSED' as const },
                ...(prev.missedErrands ?? []),
              ].slice(0, 6)
            : prev.missedErrands,
          points: typeof json.points === 'number' ? json.points : prev.points,
        };
      });
      showToast(
        `Suruhan ditandai tidak dikerjakan (-${penaltyPoints} poin anak).`
      );
    } catch {
      showToast('Tidak dapat terhubung ke server.');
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
    try {
      const res = await fetch(`/api/errands/${errandId}`, { method: 'DELETE' });
      if (!res.ok) {
        setStatusData((prev) =>
          prev ? { ...prev, queuedErrands: prevErrands } : prev
        );
        showToast('Gagal membatalkan suruhan.');
      }
    } catch {
      setStatusData((prev) =>
        prev ? { ...prev, queuedErrands: prevErrands } : prev
      );
      showToast('Tidak dapat terhubung ke server.');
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
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error ?? 'Gagal mengirim apresiasi.');
        return;
      }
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
    } catch {
      showToast('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    sendQuickCheerRef.current = () => {
      void handleSendAppreciation(QUICK_APPRECIATIONS[0]);
    };
  });

  async function handleLogout() {
    clearClientCache();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  if (loading || !statusData) {
    return <ParentSkeleton />;
  }

  if (statusData.needsFamilyJoin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#F7F9FC] bg-dot-grid">
        <div className="w-full max-w-md bg-white rounded-[24px] border-2 border-slate-200 shadow-[0_6px_0_#e2e8f0] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#2563EB] font-bold text-lg">
            <KeyRound className="h-5 w-5" />
            Hubungkan ke Ruang Keluarga
          </div>
          <p className="text-sm text-slate-600">
            Masukkan 6 karakter Kode Gabung dari akun Pelajar (untuk demo,
            gunakan kode{' '}
            <code className="font-mono font-bold text-slate-900">
              FOKUS1
            </code>
            ).
          </p>
          {toast && (
            <div className="rounded-xl bg-red-50 border border-red-200/70 text-red-700 text-xs font-semibold px-4 py-3 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{toast}</span>
            </div>
          )}
          <form onSubmit={handleJoinFamily} className="space-y-3">
            <input
              type="text"
              required
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              placeholder="Contoh: FOKUS1"
              className="w-full rounded-2xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-sm font-mono font-bold uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white py-3 text-sm font-bold shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 cursor-pointer"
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
  const focusRemainingMins = statusData.activeSession
    ? nowMs === null
      ? Math.max(0, Math.ceil(statusData.activeSession.remainingSeconds / 60))
      : Math.max(
          0,
          Math.ceil(
            (new Date(statusData.activeSession.endsAt).getTime() - nowMs) /
              60_000
          )
        )
    : 0;
  const rewardRemainingMins = statusData.activeRewardClaim
    ? nowMs !== null && statusData.activeRewardClaim.endsAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(statusData.activeRewardClaim.endsAt).getTime() - nowMs) /
              60_000
          )
        )
      : (statusData.activeRewardClaim.durationMinutes ?? 0)
    : 0;

  return (
    <div className="min-h-screen mobile-land:h-dvh mobile-land:overflow-hidden mobile-land:flex mobile-land:flex-col bg-[#F7F9FC] pb-12 mobile-land:pb-2">
      <Toaster position="top-right" richColors />
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 mobile-land:pt-2 space-y-5 mobile-land:space-y-2.5 mobile-land:flex-1 mobile-land:min-h-0 mobile-land:flex mobile-land:flex-col">
        {/* Floating Pill Top Bar */}
        <header className="shrink-0 rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] mobile-land:shadow-[0_3px_0_#e2e8f0] px-4 mobile-land:px-3 py-2.5 mobile-land:py-1.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <BrandMascot2D size={32} className="mobile-land:w-6" />
            <span className="font-display font-semibold tracking-tight text-slate-900 text-sm sm:text-base mobile-land:text-xs truncate">
              FokusKeluarga
            </span>
            <span className="text-[11px] mobile-land:text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E40AF] whitespace-nowrap">
              {statusData.viewerName ?? 'Orang Tua'}
            </span>
          </div>

          <LogoutButton onConfirm={handleLogout} />
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-white border-2 border-[#2563EB] text-slate-900 text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-[0_4px_0_#DBEAFE]">
            {toast}
          </div>
        )}

        {/* Responsive wrapper: Portrait/Desktop flows vertically; Mobile Landscape switches to Fixed Left Monitor + Scrollable Right Panel */}
        <div className="space-y-5 mobile-land:space-y-0 mobile-land:flex-1 mobile-land:min-h-0 mobile-land:flex mobile-land:flex-row mobile-land:gap-3.5">
          {/* Dark Hero Live Monitor (Top in Portrait/Desktop, Fixed Left in Mobile Landscape) */}
          <section className="rounded-[24px] mobile-land:rounded-[18px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_6px_0_#1E3A5F] mobile-land:shadow-[0_4px_0_#1E3A5F] p-5 sm:p-6 mobile-land:p-3.5 text-white flex flex-col lg:flex-row mobile-land:flex-col lg:items-center mobile-land:items-stretch justify-between gap-4 mobile-land:gap-2.5 mobile-land:w-[265px] mobile-land:shrink-0 mobile-land:overflow-y-auto no-scrollbar">
            <div className="flex items-start sm:items-center mobile-land:items-start gap-3.5">
              <div className="mobile-land:hidden">
                <FocusBuddyMascot size={50} darkBg />
              </div>
              <div className="hidden mobile-land:block">
                <FocusBuddyMascot size={36} darkBg />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full transition-colors duration-500 ${badge.badgeClass}`}
                  >
                    {badge.label}
                  </span>
                  <span className="text-[11px] mobile-land:text-[10px] font-semibold text-slate-300 truncate">
                    {statusData.familyName ?? 'Ruang Keluarga'}
                    {statusData.joinCode ? ` • Kode: ${statusData.joinCode}` : ''}
                  </span>
                </div>
                <h1 className="font-display font-semibold text-base sm:text-xl mobile-land:text-sm text-white leading-snug">
                  {statusData.studentName}
                  {statusData.derivedStatus === 'FOCUSING' &&
                  statusData.activeSession?.task
                    ? ` • ${statusData.activeSession.task.title}`
                    : statusData.derivedStatus === 'REWARD_ACTIVE' &&
                        statusData.activeRewardClaim
                      ? ` • ${statusData.activeRewardClaim.rewardTitle}`
                      : ''}
                </h1>
                <p className="text-xs mobile-land:text-[10px] text-slate-300 tabular-nums">
                  {statusData.derivedStatus === 'REWARD_ACTIVE' &&
                  statusData.activeRewardClaim
                    ? `SEDANG PAKAI HADIAH · ${statusData.activeRewardClaim.rewardTitle} (Sisa ${rewardRemainingMins}m)`
                    : statusData.derivedStatus === 'FOCUSING' &&
                        statusData.activeSession
                      ? `Sisa ${focusRemainingMins}m • Selesai ${new Date(
                          statusData.activeSession.endsAt
                        ).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })} WIB`
                      : badge.helper}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-bold text-slate-300">Fokus</p>
                <p className="font-display text-lg mobile-land:text-sm font-semibold text-blue-400 tabular-nums">
                  {statusData.todayFocusMinutes}m
                </p>
              </div>
              <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-bold text-slate-300">Poin</p>
                <p className="font-display text-lg mobile-land:text-sm font-semibold text-amber-400 tabular-nums">
                  {statusData.points}
                </p>
              </div>
              <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-bold text-slate-300">Streak</p>
                <p className="font-display text-lg mobile-land:text-sm font-semibold text-emerald-400 tabular-nums">
                  {statusData.streak} Hr
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSendAppreciation(QUICK_APPRECIATIONS[0])}
              className="hidden mobile-land:flex items-center justify-center gap-1.5 rounded-xl bg-[#FEF3C7] hover:bg-amber-200 text-[#92400E] py-2 text-xs font-bold shadow-[0_3px_0_#D97706] active:translate-y-0.5 cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5 fill-[#92400E]" />
              Kirim Apresiasi Cepat
            </button>
          </section>

          {/* 3-Column Board (Desktop) / Single Column (Portrait) / Scrollable Right Panel (Mobile Landscape) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 mobile-land:grid-cols-1 gap-5 mobile-land:gap-3.5 items-start mobile-land:flex-1 mobile-land:min-w-0 mobile-land:h-full mobile-land:overflow-y-auto no-scrollbar mobile-land:pr-1 mobile-land:pb-3">
            {/* Column 1: Create New Errand */}
            <div>
              <ParentErrandForm
                studentIsFocusing={statusData.derivedStatus === 'FOCUSING'}
                busy={busy}
                onSubmit={handleCreateErrand}
              />
            </div>

            {/* Column 2: Queued Errands & Penalty + Quick Cheer + History */}
            <div className="space-y-5 mobile-land:space-y-3.5">
              <div
                className={`rounded-[22px] border bg-white shadow-sm p-5 space-y-3.5 ${
                  statusData.queuedErrands.some((e) => e.priority === 'URGENT')
                    ? 'border-red-300'
                    : 'border-slate-200/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-slate-900 text-base">
                    Antrean &amp; Penalti
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full tabular-nums whitespace-nowrap shrink-0 ${
                      statusData.queuedErrands.length === 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        statusData.queuedErrands.length === 0
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                    />
                    {statusData.queuedErrands.length} Menunggu
                  </span>
                </div>

                {statusData.queuedErrands.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50/70 border border-slate-200/70 p-4 text-center space-y-1.5">
                    <Mascot3DStage
                      size={96}
                      darkSurface={false}
                      className="w-[96px] h-auto mx-auto"
                    />
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46]">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Semua Suruhan Beres
                    </div>
                    <p className="text-xs text-slate-600">
                      Tidak ada suruhan yang menunggu saat ini.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {statusData.queuedErrands.map((errand) => {
                      const penalty = errand.penaltyPoints ?? 10;
                      return (
                        <div
                          key={errand.id}
                          className="rounded-2xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                    errand.priority === 'URGENT'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-blue-100 text-[#1E40AF]'
                                  }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      errand.priority === 'URGENT'
                                        ? 'bg-red-500'
                                        : 'bg-blue-600'
                                    }`}
                                  />
                                  {errand.priority === 'URGENT'
                                    ? 'Mendesak'
                                    : 'Antrean Jeda'}
                                </span>
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 tabular-nums">
                                  PENALTI -{penalty} POIN
                                </span>
                              </div>
                              <p className="font-bold text-sm text-slate-900 mt-1.5">
                                {errand.title}
                              </p>
                              {errand.note && (
                                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                  {errand.note}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label="Batalkan suruhan"
                              disabled={busy}
                              onClick={() => void handleDeleteErrand(errand.id)}
                              className="text-slate-400 hover:text-[#EF4444] p-1 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleMissErrand(errand.id, penalty)}
                            className="w-full rounded-xl bg-red-600 hover:bg-red-700 text-white py-2 text-xs font-bold tabular-nums shadow-[0_3px_0_#991B1B] active:translate-y-0.5 transition cursor-pointer"
                          >
                            Tidak Dikerjakan (-{penalty} Poin)
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Heart className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  </div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Kirim Apresiasi Cepat
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_APPRECIATIONS.map((msg) => (
                    <button
                      key={msg}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSendAppreciation(msg)}
                      className="rounded-full bg-white hover:bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-800 transition cursor-pointer"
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
                    className="flex-1 rounded-xl border-2 border-slate-200 bg-[#F7F9FC] px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 cursor-pointer"
                  >
                    Kirim
                  </button>
                </form>
              </div>

              {(statusData.doneErrands.length > 0 ||
                (statusData.missedErrands && statusData.missedErrands.length > 0)) && (
                <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-4 space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Riwayat Singkat
                  </h3>
                  <div className="space-y-1.5">
                    {statusData.doneErrands.slice(0, 3).map((errand) => (
                      <div
                        key={errand.id}
                        className="flex items-center gap-2 text-xs font-medium text-slate-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                        <span className="line-through">{errand.title}</span>
                      </div>
                    ))}
                    {(statusData.missedErrands ?? []).slice(0, 3).map((errand) => (
                      <div
                        key={errand.id}
                        className="flex items-center justify-between gap-2 text-xs font-bold text-[#991B1B]"
                      >
                        <span className="line-through">{errand.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] tabular-nums">
                          -{errand.penaltyPoints ?? 10} poin
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Column 3: Rewards Approval & Weekly Focus Monitor */}
            <div className="space-y-5 mobile-land:space-y-3.5">
              <FamilyRewardsCard
                role="PARENT"
                studentPoints={statusData.points}
                refreshTrigger={syncVersion}
                onAfterChange={(msg) => {
                  if (msg) showToast(msg);
                }}
              />

              <WeeklyFocusCard
                weeklyFocus={statusData.weeklyFocus}
                todayFocusMinutes={statusData.todayFocusMinutes}
                dailyGoalMinutes={50}
                subtitle={`Pantauan menit fokus ${statusData.studentName ?? 'anak'}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
