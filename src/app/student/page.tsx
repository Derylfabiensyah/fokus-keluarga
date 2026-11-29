'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Flame,
  Trophy,
  Copy,
  Check,
  Heart,
  CheckCircle2,
  Inbox,
  Smartphone,
  ChevronRight,
  KeyRound,
  X,
  ShieldCheck,
  Gift,
  Clock,
  Play,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import {
  FocusTimerCard,
  type ActiveSessionData,
  type ActiveRewardClaimData,
} from '@/components/FocusTimerCard';
import { MicroTaskList, type StudyTaskItem } from '@/components/MicroTaskList';
import { UrgentBanner, type ErrandItem } from '@/components/UrgentBanner';
import { BrandMascot2D, Mascot3DStage } from '@/components/FocusBuddyMascot';
import { LogoutButton } from '@/components/LogoutButton';
import {
  WeeklyFocusCard,
  type WeeklyFocusPoint,
} from '@/components/WeeklyFocusCard';
import { StudentSkeleton } from '@/components/DashboardSkeletons';
import {
  CACHE_KEYS,
  clearClientCache,
  getCached,
  setCached,
} from '@/lib/client-cache';

type RewardTarget = {
  id: string;
  title: string;
  costPoints: number;
};

type FamilyStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  familyId: string | null;
  familyName?: string;
  joinCode: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'REWARD_ACTIVE' | 'AVAILABLE' | 'OFFLINE';
  activeSession: ActiveSessionData | null;
  activeRewardClaim?: ActiveRewardClaimData | null;
  approvedRewardClaims?: Array<{
    id: string;
    rewardTitle: string;
    durationMinutes: number | null;
    status: 'APPROVED';
  }>;
  queuedErrands: ErrandItem[];
  urgentErrands: ErrandItem[];
  points: number;
  streak: number;
  todayFocusMinutes: number;
  weeklyFocus?: WeeklyFocusPoint[];
  recentAppreciations: Array<{
    id: string;
    message: string;
    createdAt: string;
    parent?: { name: string };
  }>;
};

export default function StudentDashboardPage() {
  const router = useRouter();
  const [statusData, setStatusData] = useState<FamilyStatusResponse | null>(() => {
    const cached = getCached<FamilyStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole === 'STUDENT' ? cached : null;
  });
  const [tasks, setTasks] = useState<StudyTaskItem[]>(
    () => getCached<StudyTaskItem[]>(CACHE_KEYS.TASKS) ?? []
  );
  const [rewards, setRewards] = useState<RewardTarget[]>(
    () => getCached<{ rewards?: RewardTarget[] }>(CACHE_KEYS.REWARDS)?.rewards ?? []
  );
  const [loading, setLoading] = useState(() => {
    const cached = getCached<FamilyStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole !== 'STUDENT';
  });
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCodeDialog, setShowCodeDialog] = useState(false);
  const codePopoverRef = useRef<HTMLDivElement>(null);
  const antreanRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pointsPop, setPointsPop] = useState(false);
  const [celebrationEvent, setCelebrationEvent] = useState<{
    id: number;
    pointsAwarded: number;
    minutes: number;
  } | null>(null);
  const [summaryModalData, setSummaryModalData] = useState<{
    pointsAwarded: number;
    minutes: number;
  } | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [restPresetTrigger, setRestPresetTrigger] = useState(0);

  useEffect(() => {
    if (!showCodeDialog) return;
    function handleOutsideClick(e: MouseEvent) {
      if (
        codePopoverRef.current &&
        !codePopoverRef.current.contains(e.target as Node)
      ) {
        setShowCodeDialog(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showCodeDialog]);

  const loadAll = useCallback(async () => {
    try {
      const [statusRes, tasksRes, rewardsRes] = await Promise.all([
        fetch('/api/family/status'),
        fetch('/api/tasks'),
        fetch('/api/rewards'),
      ]);

      if (statusRes.status === 401) {
        clearClientCache();
        router.replace('/login');
        return;
      }

      if (statusRes.ok) {
        const statusJson: FamilyStatusResponse = await statusRes.json();
        if (statusJson.viewerRole && statusJson.viewerRole !== 'STUDENT') {
          router.replace('/parent');
          return;
        }
        setCached(CACHE_KEYS.STATUS, statusJson);
        setStatusData(statusJson);
      }

      if (tasksRes.ok) {
        const tasksJson = await tasksRes.json();
        const nextTasks = tasksJson.tasks ?? [];
        setCached(CACHE_KEYS.TASKS, nextTasks);
        setTasks(nextTasks);
      }

      if (rewardsRes.ok) {
        const rewardsJson = await rewardsRes.json();
        setCached(CACHE_KEYS.REWARDS, rewardsJson);
        setRewards(rewardsJson.rewards ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAll();
    const orientationApi = (
      screen as Screen & {
        orientation?: { lock?: (mode: string) => Promise<void> };
      }
    ).orientation;
    orientationApi?.lock?.('landscape').catch(() => {});
  }, [loadAll]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  async function handleStartSession(
    durationMinutes: number,
    focusTitle?: string,
    endActiveReward?: boolean
  ) {
    setBusy(true);
    try {
      const cleanTitle = focusTitle?.trim();
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          durationMinutes,
          focusTitle: cleanTitle || undefined,
          endActiveReward: endActiveReward || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Gagal memulai sesi');
        return;
      }
      if (json.createdTask) {
        setTasks((prev) => [json.createdTask, ...prev]);
      }
      setStatusData((prev) =>
        prev
          ? {
              ...prev,
              derivedStatus: 'FOCUSING',
              activeSession: json.session,
              activeRewardClaim: endActiveReward ? null : prev.activeRewardClaim,
            }
          : prev
      );
      showToast('Sesi fokus dimulai! Statusmu kini terlihat oleh orang tua.');
    } finally {
      setBusy(false);
    }
  }

  async function handleStartRewardClaim(claimId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'START' }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Gagal memulai waktu hadiah');
        return;
      }
      if (json.claim) {
        setStatusData((prev) =>
          prev
            ? {
                ...prev,
                derivedStatus: 'REWARD_ACTIVE',
                activeRewardClaim: json.claim,
                approvedRewardClaims: (prev.approvedRewardClaims ?? []).filter(
                  (c) => c.id !== claimId
                ),
              }
            : prev
        );
        showToast(`Mode Hadiah "${json.claim.rewardTitle}" dimulai!`);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteRewardClaim(claimId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'COMPLETE' }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Gagal mengakhiri waktu hadiah');
        return;
      }
      setStatusData((prev) =>
        prev
          ? {
              ...prev,
              derivedStatus: 'AVAILABLE',
              activeRewardClaim: null,
            }
          : prev
      );
      showToast('Waktu Hadiah Selesai—terima kasih sudah menepati batas waktu!');
    } finally {
      setBusy(false);
    }
  }

  async function handleSessionAction(
    sessionId: string,
    action: 'PAUSE' | 'RESUME' | 'COMPLETE' | 'CANCEL',
    cancelReason?: string
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, cancelReason }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Gagal memperbarui sesi');
        return;
      }

      setStatusData((prev) => {
        if (!prev) return prev;
        if (action === 'PAUSE') {
          return {
            ...prev,
            derivedStatus: 'PAUSED',
            activeSession: prev.activeSession
              ? { ...prev.activeSession, ...json.session }
              : json.session,
          };
        }
        if (action === 'RESUME') {
          return {
            ...prev,
            derivedStatus: 'FOCUSING',
            activeSession: prev.activeSession
              ? { ...prev.activeSession, ...json.session }
              : json.session,
          };
        }
        const addedMinutes =
          action === 'COMPLETE' && !json.alreadyCompleted
            ? typeof json.actualMinutes === 'number'
              ? json.actualMinutes
              : (json.session?.durationMinutes ?? 0)
            : 0;
        return {
          ...prev,
          derivedStatus: 'AVAILABLE',
          activeSession: null,
          points: typeof json.points === 'number' ? json.points : prev.points,
          streak: typeof json.streak === 'number' ? json.streak : prev.streak,
          todayFocusMinutes: prev.todayFocusMinutes + addedMinutes,
          weeklyFocus: prev.weeklyFocus?.map((d) =>
            d.isToday ? { ...d, minutes: d.minutes + addedMinutes } : d
          ),
        };
      });

      if (action === 'COMPLETE') {
        if (json.alreadyCompleted) {
          return;
        }
        const recorded =
          typeof json.actualMinutes === 'number'
            ? json.actualMinutes
            : (json.session?.durationMinutes ?? 0);
        if (json.rewardAwarded === false) {
          showToast(
            `Sesi dicatat ${recorded} menit (tanpa poin — selesaikan minimal 80% target & min. 5m untuk +15 poin).`
          );
        } else {
          setCelebrationEvent({
            id: Date.now(),
            pointsAwarded: 15,
            minutes: recorded,
          });
          setSummaryModalData({
            pointsAwarded: 15,
            minutes: recorded,
          });
        }
      } else if (action === 'PAUSE') {
        showToast('Sesi dijeda tanpa penalti. Sisa waktu tersimpan.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteErrand(errandId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/errands/${errandId}`, {
        method: 'PATCH',
      });
      const json = await res.json();
      if (res.ok) {
        setStatusData((prev) =>
          prev
            ? {
                ...prev,
                queuedErrands: prev.queuedErrands.filter((e) => e.id !== errandId),
                urgentErrands: prev.urgentErrands.filter((e) => e.id !== errandId),
                points: typeof json.points === 'number' ? json.points : prev.points,
                streak: typeof json.streak === 'number' ? json.streak : prev.streak,
              }
            : prev
        );
        showToast('Suruhan selesai! +10 poin konsistensi ditambahkan.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateTask(title: string, steps: string[]) {
    setBusy(true);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, steps }),
      });
      const json = await res.json();
      if (res.ok && json.task) {
        setTasks((prev) => [json.task, ...prev]);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleTask(taskId: string, isDone: boolean) {
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, isDone } : t))
    );
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDone }),
    });
    if (!res.ok) {
      setTasks(prevTasks);
    }
  }

  async function handleDeleteTask(taskId: string) {
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    if (!res.ok) {
      setTasks(prevTasks);
    }
  }

  async function handleClearCompletedTasks() {
    const completedIds = tasks.filter((t) => t.isDone).map((t) => t.id);
    if (completedIds.length === 0) return;
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => !t.isDone));
    const results = await Promise.all(
      completedIds.map((id) => fetch(`/api/tasks/${id}`, { method: 'DELETE' }))
    );
    if (results.some((res) => !res.ok)) {
      setTasks(prevTasks);
      void loadAll();
    }
  }

  async function handleToggleStep(taskId: string, stepId: string, isDone: boolean) {
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              steps: t.steps.map((s) => (s.id === stepId ? { ...s, isDone } : s)),
            }
          : t
      )
    );
    const res = await fetch(`/api/tasks/${taskId}/steps/${stepId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDone }),
    });
    if (!res.ok) {
      setTasks(prevTasks);
    }
  }

  async function handleLogout() {
    clearClientCache();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  async function handleCopyCode() {
    if (!statusData?.joinCode) return;
    await navigator.clipboard.writeText(statusData.joinCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (loading || !statusData) {
    return <StudentSkeleton />;
  }

  const normalErrands = statusData.queuedErrands.filter(
    (e) => e.priority === 'NORMAL'
  );
  const approvedDurationClaims = (statusData.approvedRewardClaims ?? []).filter(
    (c) => typeof c.durationMinutes === 'number' && c.durationMinutes > 0
  );
  const queuedTotal = normalErrands.length + statusData.urgentErrands.length;
  const queuedParentName =
    normalErrands[0]?.createdBy?.name ??
    statusData.urgentErrands[0]?.createdBy?.name ??
    'Orang Tua';
  const isFocusing = statusData.derivedStatus === 'FOCUSING';
  const sortedRewards = [...rewards].sort((a, b) => a.costPoints - b.costPoints);
  const nextReward =
    sortedRewards.find((r) => r.costPoints > statusData.points) ??
    sortedRewards[sortedRewards.length - 1] ??
    null;
  const targetPoints = nextReward?.costPoints ?? 50;
  const targetPct = Math.min(
    100,
    Math.round((statusData.points / Math.max(1, targetPoints)) * 100)
  );
  const pointsShort = nextReward ? Math.max(0, nextReward.costPoints - statusData.points) : 0;

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F7F9FC]">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      {/* Landscape-only guard for narrow portrait phones */}
      <div className="hidden max-md:portrait:flex fixed inset-0 z-50 bg-[#F7F9FC] flex-col items-center justify-center p-6 text-center space-y-4">
        <Mascot3DStage size={108} darkSurface={false} className="w-[108px] h-auto" />
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DBEAFE] text-[#1E40AF] text-xs font-bold">
          <Smartphone className="h-4 w-4 -rotate-90" />
          Mode Belajar Landscape
        </div>
        <h2 className="font-display text-2xl font-semibold text-slate-900">
          Putar HP ke Mode Landscape
        </h2>
        <p className="text-sm text-slate-600 max-w-xs leading-relaxed">
          Kokpit fokus pelajar dirancang khusus dalam posisi horizontal agar
          timer fokus tetap terlihat di kiri saat kamu mengerjakan misi di
          kanan.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-full border-2 border-slate-200 bg-white text-slate-600 text-xs font-bold"
        >
          Keluar Akun
        </button>
      </div>

      {/* Main Fixed-Height Cockpit Container */}
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 mobile-land:pt-2 pb-3 mobile-land:pb-2 gap-3.5 mobile-land:gap-2.5">
        {/* Fixed Slim Floating Pill Top Bar */}
        <header className="shrink-0 rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] mobile-land:shadow-[0_3px_0_#e2e8f0] px-4 mobile-land:px-3 py-2.5 mobile-land:py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMascot2D size={32} className="mobile-land:w-6" />
            <span className="font-display font-semibold tracking-tight text-slate-900 text-sm sm:text-base mobile-land:text-xs truncate">
              FokusKeluarga
            </span>
            <span className="text-[11px] mobile-land:text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E40AF] whitespace-nowrap">
              {statusData.studentName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/student/rewards"
              prefetch={true}
              title="Buka detail poin & Toko Hadiah Keluarga"
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 text-[11px] mobile-land:text-[10px] font-bold tabular-nums whitespace-nowrap transition cursor-pointer ${
                pointsPop ? 'animate-badge-pop' : ''
              }`}
            >
              <Trophy className="h-3 w-3" />
              <span>{statusData.points} POIN</span>
              <span className="hidden md:inline mobile-land:hidden">• Hadiah</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] mobile-land:text-[10px] font-bold tabular-nums whitespace-nowrap">
              <Flame className="h-3 w-3 text-[#F59E0B] fill-[#F59E0B]" />
              {statusData.streak} HR
            </div>
            {statusData.joinCode && (
              <div ref={codePopoverRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowCodeDialog((v) => !v)}
                  aria-expanded={showCodeDialog}
                  title="Lihat kode gabung untuk orang tua"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 text-[11px] mobile-land:text-[10px] font-bold transition cursor-pointer whitespace-nowrap ${
                    showCodeDialog
                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  }`}
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Kode</span>
                  <span className="hidden sm:inline mobile-land:hidden">Ortu</span>
                </button>

                {showCodeDialog && (
                  <div
                    role="dialog"
                    aria-label="Kode Gabung Orang Tua"
                    className="absolute right-0 top-full mt-2 z-40 w-64 rounded-2xl bg-white border-2 border-slate-200 shadow-[0_6px_0_#cbd5e1] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        Kode Gabung Orang Tua
                      </span>
                      <button
                        type="button"
                        aria-label="Tutup dialog kode"
                        onClick={() => setShowCodeDialog(false)}
                        className="text-slate-400 hover:text-slate-800 p-0.5 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#F7F9FC] border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-base font-extrabold tracking-widest text-slate-900">
                        {statusData.joinCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-bold shadow-[0_2px_0_#1E40AF] cursor-pointer transition"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3 w-3" />
                            Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Salin
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-snug">
                      Masukkan kode ini di akun Orang Tua untuk terhubung ke{' '}
                      <strong className="text-slate-900">
                        {statusData.familyName ?? 'Ruang Keluarga'}
                      </strong>
                      .
                    </p>
                  </div>
                )}
              </div>
            )}
            <LogoutButton onConfirm={handleLogout} />
          </div>
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-white border-2 border-[#2563EB] text-slate-900 text-xs sm:text-sm font-semibold px-4 py-2 shadow-[0_4px_0_#DBEAFE]">
            {toast}
          </div>
        )}

        {/* Fixed Left Focus Tower + Scrollable Right Quest Panel */}
        <div className="flex-1 min-h-0 flex flex-row gap-3 sm:gap-4 lg:gap-6">
          {/* Fixed Left Focus Tower */}
          <aside className="w-[260px] sm:w-[275px] md:w-[300px] lg:w-[360px] mobile-land:w-[270px] shrink-0 h-full overflow-y-auto no-scrollbar pb-2 space-y-4">
            <FocusTimerCard
              activeSession={statusData.activeSession}
              activeRewardClaim={statusData.activeRewardClaim ?? null}
              busy={busy}
              onStart={handleStartSession}
              onAction={handleSessionAction}
              onCompleteReward={handleCompleteRewardClaim}
              onStartFocusFromReward={(dur, title) =>
                handleStartSession(dur, title, true)
              }
              celebrationEvent={celebrationEvent}
              restPresetTrigger={restPresetTrigger}
              onPointsFloat={() => {
                setPointsPop(true);
                window.setTimeout(() => setPointsPop(false), 600);
              }}
              onOpenSummaryModal={() => setShowSummaryModal(true)}
              onCelebrationDone={() => setCelebrationEvent(null)}
            />

            {!statusData.activeSession &&
              !statusData.activeRewardClaim &&
              approvedDurationClaims.length > 0 && (
                <div className="rounded-[22px] bg-[#FEF3C7] border-2 border-[#F59E0B] shadow-[0_5px_0_#D97706] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                      <Gift className="h-4 w-4 text-[#D97706]" />
                      Voucher Hadiah Siap
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#92400E] tabular-nums">
                      {approvedDurationClaims.length} siap
                    </span>
                  </div>
                  <div className="space-y-2">
                    {approvedDurationClaims.map((claim) => (
                      <div
                        key={claim.id}
                        className="rounded-xl bg-white border border-amber-300 px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {claim.rewardTitle}
                          </p>
                          <p className="text-[11px] font-semibold text-[#92400E] flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {claim.durationMinutes} menit
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleStartRewardClaim(claim.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-slate-950 text-[11px] font-bold shadow-[0_2px_0_#B45309] active:translate-y-0.5 cursor-pointer shrink-0"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Mulai Waktu Hadiah
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Target Hadiah Card (Desktop Left Column below Timer, hidden in mobile landscape so timer keeps full room) */}
            {nextReward && (
              <Link
                href="/student/rewards"
                className="hidden lg:block mobile-land:hidden rounded-[22px] bg-white border border-slate-200/80 shadow-sm hover:border-slate-300 p-4 space-y-2.5 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Gift className="h-4 w-4" />
                    </div>
                    <span className="font-bold text-sm text-slate-900">
                      Target Hadiah
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 tabular-nums">
                    {statusData.points}/{nextReward.costPoints} Poin
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                    style={{ width: `${targetPct}%` }}
                  />
                </div>
                <p className="text-xs font-semibold text-slate-600 leading-snug">
                  {pointsShort === 0
                    ? `Poinmu sudah cukup untuk "${nextReward.title}"! Klik untuk tukar ›`
                    : `Tinggal ${pointsShort} poin lagi untuk "${nextReward.title}" ›`}
                </p>
              </Link>
            )}
          </aside>

          {/* Independently Scrollable Right Panel */}
          <main className="flex-1 min-w-0 h-full overflow-y-auto no-scrollbar pr-1 pb-4 space-y-4 mobile-land:space-y-3">
            <UrgentBanner
              urgentErrands={statusData.urgentErrands}
              hasActiveSession={statusData.activeSession?.status === 'ACTIVE'}
              busy={busy}
              onPauseForUrgent={() => {
                if (statusData.activeSession) {
                  void handleSessionAction(statusData.activeSession.id, 'PAUSE');
                }
              }}
              onMarkDone={(id) => void handleCompleteErrand(id)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 mobile-land:grid-cols-1 gap-4 mobile-land:gap-3 items-start">
              <MicroTaskList
                tasks={tasks}
                busy={busy}
                onCreateTask={handleCreateTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onToggleStep={handleToggleStep}
                onClearCompleted={handleClearCompletedTasks}
              />

              <div
                ref={antreanRef}
                className={`rounded-[22px] border bg-white shadow-sm p-4 sm:p-5 space-y-3.5 transition ${
                  statusData.urgentErrands.length > 0
                    ? 'border-red-300'
                    : 'border-slate-200/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                      <Inbox className="h-4 w-4" />
                    </div>
                    <h2 className="font-bold text-slate-900 text-base leading-tight">
                      Antrean Jeda Ortu
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full tabular-nums whitespace-nowrap shrink-0 ${
                      normalErrands.length === 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        normalErrands.length === 0
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                    />
                    {normalErrands.length} Menunggu
                  </span>
                </div>

                {isFocusing && normalErrands.length > 0 && (
                  <p className="text-xs sm:text-sm font-medium text-[#1E40AF] bg-blue-50 rounded-xl px-3.5 py-2.5">
                    Tenang—suruhan ini disimpan dulu dan dikerjakan saat sesi
                    fokus selesai nanti.
                  </p>
                )}

                {normalErrands.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50/70 border border-slate-200/70 p-4 text-center space-y-2">
                    <Mascot3DStage
                      size={100}
                      darkSurface={false}
                      className="w-[100px] h-auto mx-auto"
                    />
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46]">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Status Aman • Bebas Gangguan
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Belum ada titipan suruhan di antrean jeda. Waktunya fokus
                      penuh!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {normalErrands.map((errand) => (
                      <div
                        key={errand.id}
                        className="rounded-2xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-2"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-sm text-slate-900">
                            {errand.title}
                          </p>
                          {errand.note && (
                            <p className="text-xs sm:text-sm text-slate-600">
                              {errand.note}
                            </p>
                          )}
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 tabular-nums">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            TERLEWAT: -{errand.penaltyPoints ?? 10} POIN
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleCompleteErrand(errand.id)}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 text-xs font-bold shadow-[0_3px_0_#047857] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Tandai Selesai (+10 Poin)
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Warm Appreciation Card (Balanced 2-col layout) */}
            <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Heart className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  </div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Apresiasi dari Orang Tua
                  </h2>
                </div>
                {nextReward && (
                  <Link
                    href="/student/rewards"
                    className="lg:hidden mobile-land:inline-flex inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 tabular-nums"
                  >
                    <Gift className="h-3 w-3" />
                    {pointsShort === 0
                      ? `Siap tukar: ${nextReward.title}`
                      : `Target: ${statusData.points}/${nextReward.costPoints} Poin`}
                  </Link>
                )}
              </div>

              {statusData.recentAppreciations.length === 0 ? (
                <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
                  Belum ada pesan apresiasi hari ini. Selesaikan satu sesi fokus
                  untuk mendapat dukungan hangat dari orang tua!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {statusData.recentAppreciations.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-amber-50 px-4 py-3.5"
                    >
                      <p className="text-sm text-amber-950 font-semibold">
                        &ldquo;{item.message}&rdquo;
                      </p>
                      <p className="text-xs font-bold text-[#92400E] mt-1">
                        — {item.parent?.name ?? 'Orang Tua'}
                      </p>
                    </div>
                  ))}
                  {statusData.recentAppreciations.length === 1 && (
                    <div className="rounded-xl bg-slate-100 px-4 py-3.5 flex flex-col justify-between gap-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#92400E]">
                        Ringkasan Apresiasi
                      </p>
                      <p className="text-sm text-slate-700">
                        Kamu menjaga <strong className="tabular-nums">{statusData.streak} hari</strong>{' '}
                        streak dengan total <strong className="tabular-nums">{statusData.points} poin</strong>.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 7-Day Weekly Focus Chart & Daily Goal */}
            <WeeklyFocusCard
              weeklyFocus={statusData.weeklyFocus}
              todayFocusMinutes={statusData.todayFocusMinutes}
              dailyGoalMinutes={50}
              subtitle="Target fokus harian & progres mingguanmu"
            />
          </main>
        </div>
      </div>

      {/* Modal Ringkasan "Sesi Fokus Selesai!" */}
      {showSummaryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-complete-title"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-[24px] bg-white border-2 border-slate-200 shadow-2xl overflow-hidden animate-modal-in">
            {/* Dark Header #16222B with 3D Kancil & Semut */}
            <div className="bg-[#16222B] px-5 py-4 text-white flex items-center gap-3.5 relative">
              <Mascot3DStage
                size={84}
                darkSurface
                className="w-[84px] h-auto shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2
                  id="session-complete-title"
                  className="font-display text-xl font-semibold text-white leading-tight"
                >
                  Sesi Fokus Selesai!
                </h2>
                <p className="text-xs text-slate-300 tabular-nums">
                  {summaryModalData?.minutes
                    ? `${summaryModalData.minutes} menit fokus tercatat oleh Kancil & Semut.`
                    : 'Kerja bagus! Konsistensimu terjaga.'}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold tabular-nums">
                    <Trophy className="h-3 w-3" />+{summaryModalData?.pointsAwarded ?? 15} Poin
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold tabular-nums">
                    <Flame className="h-3 w-3 text-[#F59E0B] fill-[#F59E0B]" />
                    Streak {statusData.streak} Hr
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup ringkasan sesi"
                onClick={() => setShowSummaryModal(false)}
                className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Reward Progress + Automatic Antrean Jeda Check */}
            <div className="p-5 space-y-4">
              {nextReward && (
                <div className="rounded-2xl bg-[#F7F9FC] border border-slate-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Progres Hadiah Terdekat
                    </span>
                    <span className="tabular-nums text-amber-800">
                      {statusData.points}/{nextReward.costPoints} Poin
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                      style={{ width: `${targetPct}%` }}
                    />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 leading-snug">
                    {pointsShort === 0
                      ? `Poinmu sekarang ${statusData.points}/${nextReward.costPoints} — ${nextReward.title} siap ditukar!`
                      : `Poinmu sekarang ${statusData.points}/${nextReward.costPoints} — tinggal ${pointsShort} poin lagi untuk ${nextReward.title}.`}
                  </p>
                </div>
              )}

              {queuedTotal > 0 ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-amber-100/80 px-4 py-3 flex items-start gap-2.5">
                    <Inbox className="h-4 w-4 text-amber-900 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-bold text-amber-900 leading-snug">
                      Ada {queuedTotal} titipan dari {queuedParentName} di Antrean
                      Jeda
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSummaryModal(false);
                        window.setTimeout(() => {
                          antreanRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          });
                        }, 80);
                      }}
                      className="flex-1 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-2.5 px-4 text-xs sm:text-sm shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer"
                    >
                      Lihat Antrean Jeda
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestPresetTrigger((v) => v + 1);
                        setShowSummaryModal(false);
                      }}
                      className="sm:w-auto rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold py-2.5 px-4 text-xs sm:text-sm transition cursor-pointer"
                    >
                      Istirahat 5m
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800">
                    Belum ada titipan di Antrean Jeda — kamu bebas istirahat sejenak!
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRestPresetTrigger((v) => v + 1);
                        setShowSummaryModal(false);
                      }}
                      className="flex-1 rounded-2xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-2.5 px-4 text-xs sm:text-sm shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer"
                    >
                      Istirahat 5m
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSummaryModal(false)}
                      className="rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold py-2.5 px-4 text-xs sm:text-sm transition cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
