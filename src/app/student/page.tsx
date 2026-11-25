'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame,
  Trophy,
  Copy,
  Check,
  LogOut,
  Heart,
  Clock,
  CheckCircle2,
  Inbox,
} from 'lucide-react';
import { RealtimeSyncProvider } from '@/components/RealtimeSyncProvider';
import {
  FocusTimerCard,
  type ActiveSessionData,
} from '@/components/FocusTimerCard';
import { MicroTaskList, type StudyTaskItem } from '@/components/MicroTaskList';
import { UrgentBanner, type ErrandItem } from '@/components/UrgentBanner';
import { FamilyRewardsCard } from '@/components/FamilyRewardsCard';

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
  const [syncVersion, setSyncVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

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
      setSyncVersion((v) => v + 1);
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
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Memuat ruang fokus pelajar...
      </div>
    );
  }

  const normalErrands = statusData.queuedErrands.filter(
    (e) => e.priority === 'NORMAL'
  );
  const isFocusing = statusData.derivedStatus === 'FOCUSING';

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <RealtimeSyncProvider familyId={statusData.familyId} onSync={loadAll} />

      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm sm:text-base">
                Halo, {statusData.studentName}
              </h1>
              <p className="text-xs text-slate-500">
                {statusData.familyName ?? 'Ruang Keluarga'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              <Trophy className="h-3.5 w-3.5" />
              {statusData.points} Poin
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold">
              <Flame className="h-3.5 w-3.5" />
              {statusData.streak} Hari
            </div>
            {statusData.joinCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                title="Salin kode gabung untuk orang tua"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold transition cursor-pointer"
              >
                Kode Ortu: {statusData.joinCode}
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {toast && (
          <div className="rounded-xl bg-slate-900 text-white text-sm px-4 py-3 shadow-md">
            {toast}
          </div>
        )}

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <FocusTimerCard
              activeSession={statusData.activeSession}
              tasks={tasks}
              busy={busy}
              onStart={handleStartSession}
              onAction={handleSessionAction}
            />

            <MicroTaskList
              tasks={tasks}
              busy={busy}
              onCreateTask={handleCreateTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onToggleStep={handleToggleStep}
            />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div
              className={`rounded-2xl border p-5 shadow-sm space-y-3 transition ${
                isFocusing
                  ? 'bg-slate-100/80 border-slate-200'
                  : 'bg-white border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Inbox className="h-5 w-5 text-blue-600" />
                  <h2 className="font-bold text-slate-900">
                    Antrean Jeda Orang Tua
                  </h2>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {normalErrands.length} Menunggu
                </span>
              </div>

              {isFocusing && normalErrands.length > 0 && (
                <p className="text-xs text-slate-600 bg-white/80 rounded-xl px-3 py-2 border border-slate-200">
                  Tenang—suruhan ini disimpan dulu dan baru perlu kamu kerjakan
                  saat sesi fokus selesai nanti.
                </p>
              )}

              {normalErrands.length === 0 ? (
                <p className="text-sm text-slate-500 py-3">
                  Belum ada titipan suruhan di antrean jeda.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {normalErrands.map((errand) => (
                    <div
                      key={errand.id}
                      className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-sm text-slate-900">
                            {errand.title}
                          </p>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 shrink-0">
                            Terlewat: -{errand.penaltyPoints ?? 10} poin
                          </span>
                        </div>
                        {errand.note && (
                          <p className="text-xs text-slate-600 mt-0.5">
                            {errand.note}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleCompleteErrand(errand.id)}
                        className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-white py-1.5 text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Tandai Selesai (+10 poin)
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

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

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500" />
                <h2 className="font-bold text-slate-900">
                  Apresiasi dari Orang Tua
                </h2>
              </div>

              {statusData.recentAppreciations.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada pesan apresiasi hari ini. Selesaikan sesi fokus atau
                  bantu orang tua untuk mendapat apresiasi!
                </p>
              ) : (
                <div className="space-y-2">
                  {statusData.recentAppreciations.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-rose-50/70 border border-rose-100 p-3"
                    >
                      <p className="text-sm text-slate-800 font-medium">
                        &ldquo;{item.message}&rdquo;
                      </p>
                      <p className="text-xs text-rose-700 mt-1">
                        — {item.parent?.name ?? 'Orang Tua'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
