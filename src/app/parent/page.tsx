'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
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
    badgeClass: 'bg-[#658ABB] text-white',
    helper: 'Sebaiknya titipkan suruhan ke Antrean Jeda agar tidak memotong fokus.',
  },
  PAUSED: {
    label: 'DIJEDA (URUSAN MENDESAK)',
    badgeClass: 'bg-[#52636E] text-white',
    helper: 'Anak menjeda sesi fokus sementara untuk menangani urusan mendesak.',
  },
  AVAILABLE: {
    label: 'TERSEDIA / SEDANG JEDA',
    badgeClass: 'bg-[#9BB4D0] text-[#162221]',
    helper: 'Anak sedang tidak dalam sesi fokus dan siap mengerjakan antrean.',
  },
  OFFLINE: {
    label: 'OFFLINE',
    badgeClass: 'bg-[#2E3B3C] text-[#D5DAE1] border border-[#52636E]',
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
      <div className="min-h-screen flex items-center justify-center bg-[#D5DAE1] text-sm font-bold text-[#52636E]">
        Memuat pantauan orang tua...
      </div>
    );
  }

  if (statusData.needsFamilyJoin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#D5DAE1]">
        <div className="w-full max-w-md bg-white rounded-[24px] border-2 border-[#9BB4D0] shadow-[0_6px_0_#9BB4D0] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#658ABB] font-display font-bold text-lg">
            <KeyRound className="h-5 w-5" />
            Hubungkan ke Ruang Keluarga
          </div>
          <p className="text-sm font-semibold text-[#52636E]">
            Masukkan 6 karakter Kode Gabung dari akun Pelajar (untuk demo,
            gunakan kode{' '}
            <code className="font-mono font-extrabold text-[#162221]">
              FOKUS1
            </code>
            ).
          </p>
          {toast && (
            <div className="rounded-2xl bg-[#EEF1F6] border-2 border-[#52636E] text-[#162221] text-xs font-bold px-3.5 py-2.5">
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
              className="w-full rounded-2xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3.5 py-2.5 text-sm font-mono font-bold uppercase text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-[#658ABB] hover:bg-[#52636E] text-white py-3 text-sm font-extrabold shadow-[0_4px_0_#2E3B3C] active:translate-y-0.5 cursor-pointer"
            >
              Gabung Sekarang
            </button>
          </form>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-xs font-bold text-[#52636E] hover:underline cursor-pointer"
          >
            Keluar akun
          </button>
        </div>
      </div>
    );
  }

  const badge = STATUS_BADGE[statusData.derivedStatus];

  return (
    <div className="min-h-screen mobile-land:h-dvh mobile-land:overflow-hidden mobile-land:flex mobile-land:flex-col bg-[#D5DAE1] pb-12 mobile-land:pb-2">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 mobile-land:pt-2 space-y-5 mobile-land:space-y-2.5 mobile-land:flex-1 mobile-land:min-h-0 mobile-land:flex mobile-land:flex-col">
        {/* Floating Pill Top Bar */}
        <header className="shrink-0 rounded-3xl sm:rounded-full bg-white border-2 border-[#9BB4D0] shadow-[0_4px_0_#9BB4D0] mobile-land:shadow-[0_3px_0_#9BB4D0] px-4 mobile-land:px-3 py-2.5 mobile-land:py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Image
              src="/mascot-kancil.jpg"
              alt="Logo FokusKeluarga"
              width={36}
              height={36}
              unoptimized
              className="h-9 w-9 mobile-land:h-7 mobile-land:w-7 rounded-full object-cover border-2 border-[#9BB4D0] shadow-[0_2px_0_#9BB4D0] shrink-0"
            />
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="font-display font-bold text-[#162221] text-sm sm:text-base mobile-land:text-xs truncate">
                FokusKeluarga — Orang Tua
              </span>
              <span className="text-[11px] mobile-land:text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#D5DAE1] text-[#658ABB] whitespace-nowrap">
                {statusData.familyName ?? 'Keluarga'} • {statusData.joinCode}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 mobile-land:py-1 rounded-full border-2 border-[#9BB4D0] bg-white text-[#52636E] hover:bg-[#EEF1F6] text-xs mobile-land:text-[10px] font-extrabold cursor-pointer shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-[#162221] border-2 border-[#658ABB] text-white text-xs sm:text-sm font-bold px-4 py-2.5 shadow-[0_4px_0_#52636E]">
            {toast}
          </div>
        )}

        {/* Responsive wrapper: Portrait/Desktop flows vertically; Mobile Landscape switches to Fixed Left Monitor + Scrollable Right Panel */}
        <div className="space-y-5 mobile-land:space-y-0 mobile-land:flex-1 mobile-land:min-h-0 mobile-land:flex mobile-land:flex-row mobile-land:gap-3.5">
          {/* Dark Hero Live Monitor (Top in Portrait/Desktop, Fixed Left in Mobile Landscape) */}
          <section className="rounded-[24px] mobile-land:rounded-[18px] bg-[#162221] border-2 border-[#658ABB] shadow-[0_6px_0_#52636E] mobile-land:shadow-[0_4px_0_#52636E] p-5 sm:p-6 mobile-land:p-3.5 text-white flex flex-col lg:flex-row mobile-land:flex-col lg:items-center mobile-land:items-stretch justify-between gap-4 mobile-land:gap-2.5 mobile-land:w-[265px] mobile-land:shrink-0 mobile-land:overflow-y-auto">
            <div className="flex items-start sm:items-center mobile-land:items-start gap-3.5">
              <div className="mobile-land:hidden">
                <FocusBuddyMascot size={54} darkBg />
              </div>
              <div className="hidden mobile-land:block">
                <FocusBuddyMascot size={36} darkBg />
              </div>
              <div className="space-y-1 min-w-0">
                <span
                  className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badge.badgeClass}`}
                >
                  {badge.label}
                </span>
                <h1 className="font-display font-bold text-base sm:text-xl mobile-land:text-sm text-white leading-snug">
                  {statusData.studentName}
                  {statusData.derivedStatus === 'FOCUSING' &&
                  statusData.activeSession?.task
                    ? ` • ${statusData.activeSession.task.title}`
                    : ''}
                </h1>
                <p className="text-xs mobile-land:text-[10px] font-semibold text-[#D5DAE1]">
                  {statusData.derivedStatus === 'FOCUSING' &&
                  statusData.activeSession
                    ? `Selesai ${new Date(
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
              <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-extrabold text-[#D5DAE1]">Fokus</p>
                <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                  {statusData.todayFocusMinutes}m
                </p>
              </div>
              <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-extrabold text-[#D5DAE1]">Poin</p>
                <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                  {statusData.points}
                </p>
              </div>
              <div className="rounded-2xl bg-[#2E3B3C] border border-[#52636E] px-3 py-2 mobile-land:py-1.5 text-center">
                <p className="text-[10px] font-extrabold text-[#D5DAE1]">Streak</p>
                <p className="font-display text-lg mobile-land:text-sm font-bold text-[#9BB4D0]">
                  {statusData.streak} Hr
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSendAppreciation(QUICK_APPRECIATIONS[0])}
              className="hidden mobile-land:flex items-center justify-center gap-1.5 rounded-xl bg-[#52636E] hover:bg-[#658ABB] text-white py-2 text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              Kirim Semangat Cepat
            </button>
          </section>

          {/* 3-Column Board (Desktop) / Single Column (Portrait) / Scrollable Right Panel (Mobile Landscape) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 mobile-land:grid-cols-1 gap-5 mobile-land:gap-3.5 items-start mobile-land:flex-1 mobile-land:min-w-0 mobile-land:h-full mobile-land:overflow-y-auto mobile-land:pr-1 mobile-land:pb-3">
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
              <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-[#162221] text-base">
                    Antrean &amp; Penalti
                  </h2>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#D5DAE1] text-[#658ABB] whitespace-nowrap shrink-0">
                    {statusData.queuedErrands.length} Menunggu
                  </span>
                </div>

                {statusData.queuedErrands.length === 0 ? (
                  <p className="text-xs font-semibold text-[#52636E] py-2">
                    Tidak ada suruhan yang menunggu saat ini.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {statusData.queuedErrands.map((errand) => {
                      const penalty = errand.penaltyPoints ?? 10;
                      return (
                        <div
                          key={errand.id}
                          className="rounded-2xl bg-[#EEF1F6] border-2 border-[#9BB4D0] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                    errand.priority === 'URGENT'
                                      ? 'bg-[#52636E] text-white'
                                      : 'bg-[#D5DAE1] text-[#658ABB]'
                                  }`}
                                >
                                  {errand.priority === 'URGENT'
                                    ? 'Mendesak'
                                    : 'Antrean Jeda'}
                                </span>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D5DAE1] text-[#2E3B3C]">
                                  PENALTI -{penalty} POIN
                                </span>
                              </div>
                              <p className="font-extrabold text-sm text-[#162221] mt-1.5">
                                {errand.title}
                              </p>
                              {errand.note && (
                                <p className="text-xs font-semibold text-[#52636E] mt-0.5">
                                  {errand.note}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label="Batalkan suruhan"
                              disabled={busy}
                              onClick={() => void handleDeleteErrand(errand.id)}
                              className="text-[#52636E] hover:text-[#162221] p-1 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleMissErrand(errand.id, penalty)}
                            className="w-full rounded-xl bg-[#52636E] hover:bg-[#2E3B3C] text-white py-2 text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 transition cursor-pointer"
                          >
                            Tidak Dikerjakan (-{penalty} Poin)
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#658ABB] fill-[#658ABB]" />
                  <h2 className="font-display font-bold text-[#162221] text-base">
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
                      className="rounded-full bg-[#EEF1F6] border-2 border-[#9BB4D0] px-3 py-1 text-xs font-extrabold text-[#2E3B3C] hover:bg-[#D5DAE1] transition cursor-pointer"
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
                    className="flex-1 rounded-xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3 py-2 text-xs font-semibold text-[#162221] placeholder:text-[#52636E]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-xl bg-[#658ABB] hover:bg-[#52636E] text-white text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 cursor-pointer"
                  >
                    Kirim
                  </button>
                </form>
              </div>

              {(statusData.doneErrands.length > 0 ||
                (statusData.missedErrands && statusData.missedErrands.length > 0)) && (
                <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-4 space-y-2">
                  <h3 className="font-display font-bold text-[#162221] text-sm">
                    Riwayat Singkat
                  </h3>
                  <div className="space-y-1.5">
                    {statusData.doneErrands.slice(0, 3).map((errand) => (
                      <div
                        key={errand.id}
                        className="flex items-center gap-2 text-xs font-semibold text-[#52636E]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#658ABB] shrink-0" />
                        <span className="line-through">{errand.title}</span>
                      </div>
                    ))}
                    {(statusData.missedErrands ?? []).slice(0, 3).map((errand) => (
                      <div
                        key={errand.id}
                        className="flex items-center justify-between gap-2 text-xs font-bold text-[#2E3B3C]"
                      >
                        <span className="line-through">{errand.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#D5DAE1] text-[#2E3B3C]">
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
    </div>
  );
}
