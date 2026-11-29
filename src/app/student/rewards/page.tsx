'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Smartphone,
  Timer,
  Trophy,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';
import {
  BrandMascot2D,
  FocusBuddyMascot,
  Mascot3DStage,
} from '@/components/FocusBuddyMascot';
import { LogoutButton } from '@/components/LogoutButton';
import { RewardsSkeleton } from '@/components/DashboardSkeletons';
import {
  CACHE_KEYS,
  clearClientCache,
  getCached,
  setCached,
} from '@/lib/client-cache';

type RewardSummaryItem = {
  id: string;
  title: string;
  costPoints: number;
};

type RewardsStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  familyId: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'REWARD_ACTIVE' | 'AVAILABLE' | 'OFFLINE';
  points: number;
  streak: number;
  todayFocusMinutes: number;
};

const EARN_WAYS = [
  {
    badge: '+15 Poin',
    badgeClass: 'bg-blue-100 text-[#1E40AF]',
    title: 'Selesaikan Sesi Fokus',
    desc: 'Nyalakan timer belajar dan selesaikan hingga tuntas tanpa membatalkan di tengah jalan.',
    icon: Timer,
    iconBox: 'bg-blue-100 text-blue-600',
  },
  {
    badge: '+10 Poin',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    title: 'Bantu Antrean Jeda Ortu',
    desc: 'Kerjakan titipan suruhan rumah setelah sesi belajarmu selesai untuk bonus konsistensi.',
    icon: CheckCircle2,
    iconBox: 'bg-emerald-100 text-emerald-600',
  },
  {
    badge: 'Streak Harian',
    badgeClass: 'bg-amber-100 text-amber-800',
    title: 'Jaga Ritme Belajar Tiap Hari',
    desc: 'Selesaikan minimal 1 sesi fokus setiap hari untuk menjaga nyala streak agar tidak putus.',
    icon: Flame,
    iconBox: 'bg-amber-100 text-amber-600',
  },
];

export default function StudentRewardsPage() {
  const router = useRouter();
  const [statusData, setStatusData] = useState<RewardsStatusResponse | null>(() => {
    const cached = getCached<RewardsStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole === 'STUDENT' ? cached : null;
  });
  const [rewards, setRewards] = useState<RewardSummaryItem[]>(
    () => getCached<{ rewards?: RewardSummaryItem[] }>(CACHE_KEYS.REWARDS)?.rewards ?? []
  );
  const [syncVersion, setSyncVersion] = useState(0);
  const [loading, setLoading] = useState(() => {
    const cached = getCached<RewardsStatusResponse>(CACHE_KEYS.STATUS);
    return cached?.viewerRole !== 'STUDENT';
  });
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  }

  const loadStatus = useCallback(async () => {
    try {
      const [statusRes, rewardsRes] = await Promise.all([
        fetch('/api/family/status'),
        fetch('/api/rewards'),
      ]);
      if (statusRes.status === 401) {
        clearClientCache();
        router.replace('/login');
        return;
      }
      if (statusRes.ok) {
        const json: RewardsStatusResponse = await statusRes.json();
        if (json.viewerRole && json.viewerRole !== 'STUDENT') {
          router.replace('/parent');
          return;
        }
        setCached(CACHE_KEYS.STATUS, json);
        setStatusData(json);
      }
      if (rewardsRes.ok) {
        const rewardsJson = await rewardsRes.json();
        setCached(CACHE_KEYS.REWARDS, rewardsJson);
        setRewards(rewardsJson.rewards ?? []);
      }
      setSyncVersion((v) => v + 1);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadStatus();
    const orientationApi = (
      screen as Screen & {
        orientation?: { lock?: (mode: string) => Promise<void> };
      }
    ).orientation;
    orientationApi?.lock?.('landscape').catch(() => {});
  }, [loadStatus]);

  async function handleLogout() {
    clearClientCache();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  if (loading || !statusData) {
    return <RewardsSkeleton />;
  }

  const statusLabel =
    statusData.derivedStatus === 'FOCUSING'
      ? 'Fokus'
      : statusData.derivedStatus === 'PAUSED'
        ? 'Jeda'
        : statusData.derivedStatus === 'REWARD_ACTIVE'
          ? 'Hadiah'
          : 'Siap';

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
  const pointsRemaining = nextReward
    ? Math.max(0, nextReward.costPoints - statusData.points)
    : 0;

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F7F9FC]">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadStatus} />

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
          Halaman Detail Poin &amp; Toko Hadiah disesuaikan dengan kokpit
          landscape pelajar agar mudah ditukar sambil menjaga sesi fokusmu.
        </p>
        <Link
          href="/student"
          className="px-4 py-2 rounded-full bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs font-bold"
        >
          Kembali ke Fokus
        </Link>
      </div>

      {/* Main Container */}
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 mobile-land:pt-2 pb-3 mobile-land:pb-2 gap-3.5 mobile-land:gap-2.5">
        {/* Top Bar */}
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
              href="/student"
              prefetch={true}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 hover:bg-[#1D4ED8] text-white text-[11px] mobile-land:text-[10px] font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition whitespace-nowrap"
            >
              <ArrowLeft className="h-3 w-3" />
              Kembali ke Fokus
            </Link>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] mobile-land:text-[10px] font-bold tabular-nums whitespace-nowrap">
              <Trophy className="h-3 w-3" />
              {statusData.points} POIN
            </div>
            <div className="hidden sm:inline-flex mobile-land:hidden items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold tabular-nums whitespace-nowrap">
              <Flame className="h-3 w-3 text-[#F59E0B] fill-[#F59E0B]" />
              {statusData.streak} HR
            </div>
            <LogoutButton onConfirm={handleLogout} />
          </div>
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-white border-2 border-[#2563EB] text-slate-900 text-xs sm:text-sm font-semibold px-4 py-2 shadow-[0_4px_0_#DBEAFE]">
            {toast}
          </div>
        )}

        {/* Content: Top Summary (Desktop) / Left Fixed Summary (Mobile Landscape) + Scrollable Rewards & Tips */}
        <div className="flex-1 min-h-0 flex flex-col mobile-land:flex-row gap-4 mobile-land:gap-3">
          <aside className="shrink-0 mobile-land:w-[270px] mobile-land:h-full mobile-land:overflow-y-auto no-scrollbar">
            <div className="rounded-[24px] mobile-land:rounded-[18px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_6px_0_#1E3A5F] mobile-land:shadow-[0_4px_0_#1E3A5F] p-5 mobile-land:p-3.5 text-white grid grid-cols-1 lg:grid-cols-12 mobile-land:grid-cols-1 items-center gap-4 mobile-land:gap-3">
              {/* Left Points Info */}
              <div className="lg:col-span-4 mobile-land:col-span-1 flex items-center gap-3.5 mobile-land:items-start">
                <div className="mobile-land:hidden shrink-0">
                  <FocusBuddyMascot size={50} darkBg />
                </div>
                <div className="hidden mobile-land:block shrink-0">
                  <FocusBuddyMascot size={36} darkBg />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#1F2F3D] text-amber-300 border border-slate-700">
                    DETAIL POIN
                  </span>
                  <h1 className="font-display font-semibold text-2xl sm:text-3xl mobile-land:text-2xl text-amber-300 tabular-nums leading-tight">
                    {statusData.points} Poin
                  </h1>
                  <p className="text-xs mobile-land:text-[10px] text-slate-300">
                    {statusData.derivedStatus === 'FOCUSING'
                      ? 'Timer tetap berjalan aman di server.'
                      : 'Tukar poinmu dengan hadiah keluarga.'}
                  </p>
                </div>
              </div>

              {/* Center Target Progress Bar (fills middle empty area in desktop banner) */}
              <div className="lg:col-span-4 mobile-land:col-span-1 rounded-2xl bg-[#1E2E3B] border border-slate-700 px-4 py-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-200 truncate">
                    {nextReward
                      ? `Target: ${nextReward.title}`
                      : 'Target Hadiah'}
                  </span>
                  <span className="font-bold text-amber-300 tabular-nums shrink-0">
                    {targetPct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1F2F3D] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                    style={{ width: `${targetPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-slate-300 tabular-nums">
                  {nextReward
                    ? pointsRemaining === 0
                      ? 'Poinmu sudah cukup untuk menukar hadiah ini!'
                      : `Kurang ${pointsRemaining} poin lagi untuk menukar.`
                    : 'Tambahkan hadiah bersama orang tua.'}
                </p>
              </div>

              {/* Right 3 Stat Boxes */}
              <div className="lg:col-span-4 mobile-land:col-span-1 grid grid-cols-3 gap-2 shrink-0">
                <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-bold text-slate-300">Fokus</p>
                  <p className="font-display text-lg mobile-land:text-sm font-semibold text-blue-400 tabular-nums">
                    {statusData.todayFocusMinutes}m
                  </p>
                </div>
                <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-bold text-slate-300">Streak</p>
                  <p className="font-display text-lg mobile-land:text-sm font-semibold text-amber-400 tabular-nums">
                    {statusData.streak} Hr
                  </p>
                </div>
                <div className="rounded-2xl bg-[#1F2F3D] border border-slate-700 px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-bold text-slate-300">Status</p>
                  <p className="font-display text-lg mobile-land:text-sm font-semibold text-emerald-400">
                    {statusLabel}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 min-h-0 overflow-y-auto no-scrollbar pb-4 space-y-4">
            <FamilyRewardsCard
              role="STUDENT"
              studentPoints={statusData.points}
              refreshTrigger={syncVersion}
              onStartReward={() => router.push('/student')}
              onAfterChange={(msg, nextPoints) => {
                if (typeof nextPoints === 'number') {
                  setStatusData((prev) =>
                    prev ? { ...prev, points: nextPoints } : prev
                  );
                }
                if (msg) showToast(msg);
              }}
            />

            {/* Cara Cepat Tambah Poin (fills lower 45% of screen usefully) */}
            <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Cara Cepat Tambah Poin
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Konsistensi harian mempercepatmu membuka hadiah impian.
                  </p>
                </div>
                <Link
                  href="/student"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-[0_3px_0_#1E40AF] transition"
                >
                  <Timer className="h-3.5 w-3.5" />
                  Mulai Sesi Fokus
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {EARN_WAYS.map((way) => {
                  const Icon = way.icon;
                  return (
                    <div
                      key={way.title}
                      className="rounded-2xl bg-[#F7F9FC] border border-slate-200 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${way.iconBox}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums ${way.badgeClass}`}
                        >
                          {way.badge}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {way.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {way.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
