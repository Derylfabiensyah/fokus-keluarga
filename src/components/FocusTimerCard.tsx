'use client';

import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  Timer,
  RotateCcw,
} from 'lucide-react';

export type ActiveSessionData = {
  id: string;
  status: 'ACTIVE' | 'PAUSED';
  durationMinutes: number;
  remainingSeconds: number;
  endsAt: string;
  task?: { id: string; title: string } | null;
};

export type TaskOption = {
  id: string;
  title: string;
  isDone: boolean;
};

const DISTRACTION_REASONS = [
  'Distraksi HP / Media Sosial',
  'Lelah / Butuh Istirahat',
  'Interupsi Mendadak di Rumah',
  'Lainnya',
];

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerCard({
  activeSession,
  tasks,
  busy,
  onStart,
  onAction,
}: {
  activeSession: ActiveSessionData | null;
  tasks: TaskOption[];
  busy: boolean;
  onStart: (durationMinutes: number, taskId?: string) => Promise<void>;
  onAction: (
    sessionId: string,
    action: 'PAUSE' | 'RESUME' | 'COMPLETE' | 'CANCEL',
    cancelReason?: string
  ) => Promise<void>;
}) {
  const [duration, setDuration] = useState<number>(25);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(DISTRACTION_REASONS[0]);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'ACTIVE') return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  const remainingSeconds = !activeSession
    ? duration * 60
    : activeSession.status === 'PAUSED'
      ? activeSession.remainingSeconds
      : Math.max(
          0,
          Math.ceil((new Date(activeSession.endsAt).getTime() - nowMs) / 1000)
        );

  const activeTasks = tasks.filter((t) => !t.isDone);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Timer className="h-5 w-5 text-blue-600" />
          <h2 className="font-bold text-slate-900">Sesi Fokus Belajar</h2>
        </div>
        {activeSession && (
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              activeSession.status === 'ACTIVE'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {activeSession.status === 'ACTIVE'
              ? 'Sedang Fokus (Tampil ke Ortu)'
              : 'Sesi Dijeda'}
          </span>
        )}
      </div>

      <div className="rounded-2xl bg-slate-900 text-white p-6 text-center space-y-2">
        <p className="text-xs uppercase tracking-widest text-slate-400">
          {activeSession
            ? activeSession.task?.title ?? 'Sesi Fokus Umum'
            : 'Pilih Durasi Fokus'}
        </p>
        <div className="text-5xl sm:text-6xl font-mono font-bold tracking-tight">
          {formatCountdown(remainingSeconds)}
        </div>
        {activeSession?.status === 'ACTIVE' && (
          <p className="text-xs text-slate-300">
            Estimasi selesai pukul{' '}
            {new Date(activeSession.endsAt).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>

      {!activeSession ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[15, 25, 45, 60].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDuration(preset)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  duration === preset
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset} menit
              </button>
            ))}
            <div className="flex items-center gap-1.5 ml-auto">
              <label className="text-xs text-slate-500">Kustom:</label>
              <input
                type="number"
                min={5}
                max={180}
                value={duration}
                onChange={(e) =>
                  setDuration(Math.min(180, Math.max(5, Number(e.target.value) || 25)))
                }
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs text-center font-semibold"
              />
            </div>
          </div>

          {activeTasks.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kaitkan dengan Tugas Belajar (opsional)
              </label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tanpa tugas spesifik</option>
                {activeTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => onStart(duration, selectedTaskId || undefined)}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white font-semibold py-3 text-sm hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer shadow-sm"
          >
            <Play className="h-4 w-4" />
            Mulai Fokus Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activeSession.status === 'ACTIVE' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'PAUSE')}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-100 text-amber-900 font-semibold py-2.5 text-sm hover:bg-amber-200 disabled:opacity-60 transition cursor-pointer"
              >
                <Pause className="h-4 w-4" />
                Jeda
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'RESUME')}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 text-white font-semibold py-2.5 text-sm hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Lanjutkan Fokus
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => onAction(activeSession.id, 'COMPLETE')}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-white font-semibold py-2.5 text-sm hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Selesai (+15 poin)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setShowCancelModal((prev) => !prev)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold py-2.5 text-sm hover:bg-slate-50 disabled:opacity-60 transition cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              Hentikan
            </button>
          </div>

          {showCancelModal && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Catat alasan berhenti lebih awal (untuk evaluasi pola distraksi):
              </p>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {DISTRACTION_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onAction(activeSession.id, 'CANCEL', cancelReason);
                    setShowCancelModal(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                >
                  Konfirmasi Berhenti
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
