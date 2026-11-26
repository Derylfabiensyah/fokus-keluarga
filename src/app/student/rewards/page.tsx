'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Flame,
  LogOut,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

type RewardsStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  familyId: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'AVAILABLE' | 'OFFLINE';
  points: number;
  streak: number;
  todayFocusMinutes: number;
};

export default function StudentRewardsPage() {
  const router = useRouter();
  const [statusData, setStatusData] = useState<RewardsStatusResponse | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  }

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/family/status');
      if (res.status === 401) {
        router.replace('/login');
        return;
      }
      if (res.ok) {
        const json: RewardsStatusResponse = await res.json();
        if (json.viewerRole && json.viewerRole !== 'STUDENT') {
          router.replace('/parent');
          return;
        }
        setStatusData(json);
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
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  if (loading || !statusData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#D5DAE1] text-sm font-bold text-[#52636E]">
        Memuat detail poin &amp; toko hadiah...
      </div>
    );
  }

  const statusLabel =
    statusData.derivedStatus === 'FOCUSING'
      ? 'Fokus'
      : statusData.derivedStatus === 'PAUSED'
        ? 'Jeda'
        : 'Siap';

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#D5DAE1]">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadStatus} />

      {/* Landscape-only guard for narrow portrait phones */}
      <div className="hidden max-md:portrait:flex fixed inset-0 z-50 bg-[#D5DAE1] flex-col items-center justify-center p-6 text-center space-y-4">
        <FocusBuddyMascot size={96} darkBg={false} />
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#9BB4D0] text-[#658ABB] text-xs font-extrabold">
          <Smartphone className="h-4 w-4 -rotate-90" />
          Mode Belajar Landscape
        </div>
        <h2 className="font-display text-2xl font-bold text-[#162221]">
          Putar HP ke Mode Landscape
        </h2>
        <p className="text-sm font-semibold text-[#52636E] max-w-xs leading-relaxed">
          Halaman Detail Poin &amp; Toko Hadiah disesuaikan dengan kokpit
          landscape pelajar agar mudah ditukar sambil menjaga sesi fokusmu.
        </p>
        <Link
          href="/student"
          className="px-4 py-2 rounded-full bg-[#658ABB] text-white text-xs font-extrabold"
        >
          Kembali ke Fokus
        </Link>
      </div>

      {/* Main Container */}
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 mobile-land:pt-2 pb-3 mobile-land:pb-2 gap-3.5 mobile-land:gap-2.5">
        {/* Top Bar */}
        <header className="shrink-0 rounded-3xl sm:rounded-full bg-white border-2 border-[#9BB4D0] shadow-[0_4px_0_#9BB4D0] mobile-land:shadow-[0_3px_0_#9BB4D0] px-4 mobile-land:px-3 py-2.5 mobile-land:py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-bold text-[#162221] text-sm sm:text-base mobile-land:text-xs truncate">
              FokusKeluarga
            </span>
            <span className="text-[11px] mobile-land:text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#D5DAE1] text-[#658ABB] whitespace-nowrap">
              {statusData.studentName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/student"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#658ABB] hover:bg-[#52636E] text-white text-[11px] mobile-land:text-[10px] font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 transition whitespace-nowrap"
            >
              <ArrowLeft className="h-3 w-3" />
              Kembali ke Fokus
            </Link>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#162221] border-2 border-[#658ABB] text-white text-[11px] mobile-land:text-[10px] font-extrabold whitespace-nowrap">
              <Trophy className="h-3 w-3 text-[#9BB4D0]" />
              {statusData.points} POIN
            </div>
            <div className="hidden sm:inline-flex mobile-land:hidden items-center gap-1 px-2.5 py-1 rounded-full bg-[#D5DAE1] border-2 border-[#52636E] text-[#162221] text-[11px] font-extrabold whitespace-nowrap">
              <Flame className="h-3 w-3 text-[#658ABB] fill-[#658ABB]" />
              {statusData.streak} HR
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-[#9BB4D0] bg-white text-[#52636E] hover:bg-[#EEF1F6] text-[11px] mobile-land:text-[10px] font-extrabold cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline mobile-land:hidden">Keluar</span>
            </button>
          </div>
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-[#162221] border-2 border-[#658ABB] text-white text-xs sm:text-sm font-bold px-4 py-2 shadow-[0_4px_0_#52636E]">
            {toast}
          </div>
        )}

        {/* Content: Top Summary (Desktop) / Left Fixed Summary (Mobile Landscape) + Scrollable Rewards Card */}
        <div className="flex-1 min-h-0 flex flex-col mobile-land:flex-row gap-4 mobile-land:gap-3">
          <aside className="shrink-0 mobile-land:w-[265px] mobile-land:h-full mobile-land:overflow-y-auto no-scrollbar">
            <div className="rounded-[24px] mobile-land:rounded-[18px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_6px_0_#52636E] mobile-land:shadow-[0_4px_0_#52636E] p-5 mobile-land:p-3.5 text-white flex flex-col lg:flex-row mobile-land:flex-col lg:items-center mobile-land:items-stretch justify-between gap-4 mobile-land:gap-3">
              <div className="flex items-center gap-3.5 mobile-land:items-start">
                <div className="mobile-land:hidden shrink-0">
                  <FocusBuddyMascot size={56} darkBg />
                </div>
                <div className="hidden mobile-land:block shrink-0">
                  <FocusBuddyMascot size={36} darkBg />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#2E3B3C] text-[#9BB4D0] border border-[#52636E]">
                    DETAIL POIN
                  </span>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl mobile-land:text-2xl text-white leading-tight">
                    {statusData.points} Poin
                  </h1>
                  <p className="text-xs mobile-land:text-[10px] font-semibold text-[#D5DAE1]">
                    {statusData.derivedStatus === 'FOCUSING'
                      ? 'Sesi fokus tetap aman berjalan di server.'
                      : 'Tukar poin konsistensi dengan hadiah keluarga.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 shrink-0">
                <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-extrabold text-[#D5DAE1]">Fokus</p>
                  <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                    {statusData.todayFocusMinutes}m
                  </p>
                </div>
                <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-extrabold text-[#D5DAE1]">Streak</p>
                  <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                    {statusData.streak} Hr
                  </p>
                </div>
                <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                  <p className="text-[10px] font-extrabold text-[#D5DAE1]">Status</p>
                  <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                    {statusLabel}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 min-h-0 overflow-y-auto no-scrollbar pb-4">
            <FamilyRewardsCard
              role="STUDENT"
              studentPoints={statusData.points}
              refreshTrigger={syncVersion}
              onAfterChange={(msg, nextPoints) => {
                if (typeof nextPoints === 'number') {
                  setStatusData((prev) =>
                    prev ? { ...prev, points: nextPoints } : prev
                  );
                }
                if (msg) showToast(msg);
              }}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
