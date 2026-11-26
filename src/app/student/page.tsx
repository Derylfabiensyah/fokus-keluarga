'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Flame,
  Trophy,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  Inbox,
  Smartphone,
  ChevronRight,
  KeyRound,
  X,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import {
  FocusTimerCard,
  type ActiveSessionData,
} from '@/components/FocusTimerCard';
import { MicroTaskList, type StudyTaskItem } from '@/components/MicroTaskList';
import { UrgentBanner, type ErrandItem } from '@/components/UrgentBanner';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';
import { LogoutButton } from '@/components/LogoutButton';

type FamilyStatusResponse = {
  viewerRole?: 'STUDENT' | 'PARENT';
  familyId: string | null;
  familyName?: string;
  joinCode: string | null;
  studentName: string | null;
  derivedStatus: 'FOCUSING' | 'PAUSED' | 'AVAILABLE' | 'OFFLINE';
  activeSession: ActiveSessionData | null;
  queuedErrands: ErrandItem[];
  urgentErrands: ErrandItem[];
  points: number;
  streak: number;
  todayFocusMinutes: number;
  recentAppreciations: Array<{
    id: string;
    message: string;
    createdAt: string;
    parent?: { name: string };
  }>;
};

export default function StudentDashboardPage() {
  const router = useRouter();
  const [statusData, setStatusData] = useState<FamilyStatusResponse | null>(null);
  const [tasks, setTasks] = useState<StudyTaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCodeDialog, setShowCodeDialog] = useState(false);
  const codePopoverRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);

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
      const [statusRes, tasksRes] = await Promise.all([
        fetch('/api/family/status'),
        fetch('/api/tasks'),
      ]);

      if (statusRes.status === 401) {
        router.replace('/login');
        return;
      }

      if (statusRes.ok) {
        const statusJson: FamilyStatusResponse = await statusRes.json();
        if (statusJson.viewerRole && statusJson.viewerRole !== 'STUDENT') {
          router.replace('/parent');
          return;
        }
        setStatusData(statusJson);
      }

      if (tasksRes.ok) {
        const tasksJson = await tasksRes.json();
        setTasks(tasksJson.tasks ?? []);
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

  async function handleStartSession(durationMinutes: number, taskId?: string) {
    setBusy(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationMinutes, taskId }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error ?? 'Gagal memulai sesi');
        return;
      }
      setStatusData((prev) =>
        prev
          ? {
              ...prev,
              derivedStatus: 'FOCUSING',
              activeSession: json.session,
            }
          : prev
      );
      showToast('Sesi fokus dimulai! Statusmu kini terlihat oleh orang tua.');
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
          action === 'COMPLETE' && prev.activeSession
            ? prev.activeSession.durationMinutes
            : 0;
        return {
          ...prev,
          derivedStatus: 'AVAILABLE',
          activeSession: null,
          points: typeof json.points === 'number' ? json.points : prev.points,
          streak: typeof json.streak === 'number' ? json.streak : prev.streak,
          todayFocusMinutes: prev.todayFocusMinutes + addedMinutes,
        };
      });

      if (action === 'COMPLETE') {
        showToast('Mantap! Sesi selesai (+15 poin konsistensi).');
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#D5DAE1] text-sm font-bold text-[#52636E]">
        Memuat ruang fokus pelajar...
      </div>
    );
  }

  const normalErrands = statusData.queuedErrands.filter(
    (e) => e.priority === 'NORMAL'
  );
  const isFocusing = statusData.derivedStatus === 'FOCUSING';

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#D5DAE1]">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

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
          Kokpit fokus pelajar dirancang khusus dalam posisi horizontal agar
          timer fokus tetap terlihat di kiri saat kamu mengerjakan misi di
          kanan.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-full border-2 border-[#9BB4D0] bg-white text-[#52636E] text-xs font-extrabold"
        >
          Keluar Akun
        </button>
      </div>

      {/* Main Fixed-Height Cockpit Container */}
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 mobile-land:pt-2 pb-3 mobile-land:pb-2 gap-3.5 mobile-land:gap-2.5">
        {/* Fixed Slim Floating Pill Top Bar */}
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
              href="/student/rewards"
              title="Buka detail poin & Toko Hadiah Keluarga"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D5DAE1] hover:bg-[#658ABB] border-2 border-[#52636E] hover:border-[#658ABB] text-[#162221] hover:text-white text-[11px] mobile-land:text-[10px] font-extrabold whitespace-nowrap transition cursor-pointer"
            >
              <Trophy className="h-3 w-3" />
              <span>{statusData.points} POIN</span>
              <span className="hidden md:inline mobile-land:hidden">• Hadiah</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D5DAE1] border-2 border-[#52636E] text-[#162221] text-[11px] mobile-land:text-[10px] font-extrabold whitespace-nowrap">
              <Flame className="h-3 w-3 text-[#658ABB] fill-[#658ABB]" />
              {statusData.streak} HR
            </div>
            {statusData.joinCode && (
              <div ref={codePopoverRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowCodeDialog((v) => !v)}
                  aria-expanded={showCodeDialog}
                  title="Lihat kode gabung untuk orang tua"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 text-[11px] mobile-land:text-[10px] font-extrabold transition cursor-pointer whitespace-nowrap ${
                    showCodeDialog
                      ? 'bg-[#658ABB] border-[#658ABB] text-white'
                      : 'bg-[#EEF1F6] hover:bg-[#D5DAE1] border-[#9BB4D0] text-[#52636E]'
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
                    className="absolute right-0 top-full mt-2 z-40 w-64 rounded-2xl bg-white border-2 border-[#9BB4D0] shadow-[0_6px_0_#9BB4D0] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#162221]">
                        Kode Gabung Orang Tua
                      </span>
                      <button
                        type="button"
                        aria-label="Tutup dialog kode"
                        onClick={() => setShowCodeDialog(false)}
                        className="text-[#52636E] hover:text-[#162221] p-0.5 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#EEF1F6] border border-[#9BB4D0] px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-base font-extrabold tracking-widest text-[#162221]">
                        {statusData.joinCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#658ABB] hover:bg-[#52636E] text-white text-[11px] font-extrabold shadow-[0_2px_0_#2E3B3C] cursor-pointer transition"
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

                    <p className="text-[11px] font-semibold text-[#52636E] leading-snug">
                      Masukkan kode ini di akun Orang Tua untuk terhubung ke
                      ruang belajar.
                    </p>
                  </div>
                )}
              </div>
            )}
            <LogoutButton onConfirm={handleLogout} />
          </div>
        </header>

        {toast && (
          <div className="shrink-0 rounded-2xl bg-[#162221] border-2 border-[#658ABB] text-white text-xs sm:text-sm font-bold px-4 py-2 shadow-[0_4px_0_#52636E]">
            {toast}
          </div>
        )}

        {/* Fixed Left Focus Tower + Scrollable Right Quest Panel */}
        <div className="flex-1 min-h-0 flex flex-row gap-3 sm:gap-4 lg:gap-6">
          {/* Fixed Left Focus Tower */}
          <aside className="w-[260px] sm:w-[275px] md:w-[300px] lg:w-[360px] mobile-land:w-[270px] shrink-0 h-full overflow-y-auto no-scrollbar pb-2">
            <FocusTimerCard
              activeSession={statusData.activeSession}
              tasks={tasks}
              busy={busy}
              onStart={handleStartSession}
              onAction={handleSessionAction}
            />
          </aside>

          {/* Independently Scrollable Right Panel (No Filter Pills) */}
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
                className={`rounded-[22px] border-2 p-4 sm:p-5 space-y-3.5 transition ${
                  isFocusing
                    ? 'bg-white border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0]'
                    : 'bg-white border-[#658ABB] shadow-[0_5px_0_#9BB4D0]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center shrink-0">
                      <Inbox className="h-4 w-4" />
                    </div>
                    <h2 className="font-display font-bold text-[#162221] text-base leading-tight">
                      Antrean Jeda Ortu
                    </h2>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#D5DAE1] text-[#658ABB] whitespace-nowrap shrink-0">
                    {normalErrands.length} Menunggu
                  </span>
                </div>

                {isFocusing && normalErrands.length > 0 && (
                  <p className="text-xs font-semibold text-[#162221] bg-[#EEF1F6] rounded-2xl px-3.5 py-2 border border-[#9BB4D0]">
                    Tenang—suruhan ini disimpan dulu dan dikerjakan saat sesi
                    fokus selesai nanti.
                  </p>
                )}

                {normalErrands.length === 0 ? (
                  <p className="text-xs font-semibold text-[#52636E] text-center py-4">
                    Belum ada titipan suruhan di antrean jeda.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {normalErrands.map((errand) => (
                      <div
                        key={errand.id}
                        className="rounded-2xl bg-[#EEF1F6] border-2 border-[#9BB4D0] p-3.5 space-y-2"
                      >
                        <div className="space-y-1">
                          <p className="font-extrabold text-sm text-[#162221]">
                            {errand.title}
                          </p>
                          {errand.note && (
                            <p className="text-xs font-semibold text-[#52636E]">
                              {errand.note}
                            </p>
                          )}
                          <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#D5DAE1] text-[#2E3B3C]">
                            TERLEWAT: -{errand.penaltyPoints ?? 10} POIN
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleCompleteErrand(errand.id)}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#658ABB] hover:bg-[#52636E] text-white py-2 text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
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

            <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h2 className="font-display font-bold text-[#162221] text-sm sm:text-base">
                  Apresiasi dari Orang Tua
                </h2>
              </div>

              {statusData.recentAppreciations.length === 0 ? (
                <p className="text-xs font-semibold text-[#52636E]">
                  Belum ada pesan apresiasi hari ini. Selesaikan sesi fokus
                  untuk mendapat apresiasi!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {statusData.recentAppreciations.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#EEF1F6] border border-[#9BB4D0] px-3.5 py-2.5"
                    >
                      <p className="text-xs sm:text-sm text-[#162221] font-extrabold">
                        &ldquo;{item.message}&rdquo;
                      </p>
                      <p className="text-[11px] font-bold text-[#52636E] mt-1">
                        — {item.parent?.name ?? 'Orang Tua'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
