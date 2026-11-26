'use client';

import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';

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

  const totalSeconds = activeSession
    ? Math.max(1, activeSession.durationMinutes * 60)
    : Math.max(1, duration * 60);
  const progress = Math.min(1, Math.max(0, remainingSeconds / totalSeconds));
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const activeTasks = tasks.filter((t) => !t.isDone);

  return (
    <div className="rounded-[24px] bg-slate-900 border-2 border-sky-400 shadow-[0_6px_0_#38bdf8] p-6 text-white space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <FocusBuddyMascot size={52} darkBg />
          <div>
            <h2 className="font-display font-bold text-base text-white">
              Focus Buddy {activeSession ? 'Aktif' : 'Siap'}
            </h2>
            <p className="text-xs font-semibold text-sky-300">
              Tersinkron ke HP Orang Tua
            </p>
          </div>
        </div>

        <span
          className={`text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
            activeSession?.status === 'ACTIVE'
              ? 'bg-emerald-500 text-white'
              : activeSession?.status === 'PAUSED'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
          }`}
        >
          {activeSession?.status === 'ACTIVE'
            ? 'LIVE'
            : activeSession?.status === 'PAUSED'
              ? 'JEDA'
              : 'SIAP'}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center py-2">
        <div className="relative w-[196px] h-[196px] flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#1E293B"
              strokeWidth="16"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={activeSession?.status === 'PAUSED' ? '#F59E0B' : '#38BDF8'}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-4xl font-bold tracking-tight text-white">
              {formatCountdown(remainingSeconds)}
            </span>
            <span className="text-[11px] font-bold text-slate-400 mt-1">
              {activeSession?.status === 'PAUSED'
                ? 'Dijeda sementara'
                : activeSession
                  ? 'Sisa waktu fokus'
                  : 'Menit fokus'}
            </span>
          </div>
        </div>

        <div className="text-center mt-2 space-y-1">
          <p className="font-display font-bold text-lg text-white leading-snug">
            {activeSession
              ? activeSession.task?.title ?? 'Sesi Fokus Umum'
              : 'Pilih Durasi & Tugas'}
          </p>
          {activeSession?.status === 'ACTIVE' ? (
            <p className="text-xs font-semibold text-slate-400">
              Estimasi selesai{' '}
              {new Date(activeSession.endsAt).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              WIB • Hadiah +15 Poin
            </p>
          ) : (
            <p className="text-xs font-semibold text-slate-400">
              Selesai sesi penuh berhadiah +15 Poin Konsistensi
            </p>
          )}
        </div>
      </div>

      {!activeSession ? (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[15, 25, 45, 60].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDuration(preset)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  duration === preset
                    ? 'bg-sky-500 text-white shadow-[0_3px_0_#0284c7]'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset}m
              </button>
            ))}
            <input
              type="number"
              aria-label="Durasi kustom menit"
              min={5}
              max={180}
              value={duration}
              onChange={(e) =>
                setDuration(Math.min(180, Math.max(5, Number(e.target.value) || 25)))
              }
              className="w-16 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-center font-extrabold text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {activeTasks.length > 0 && (
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">Fokus umum (tanpa tugas spesifik)</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => onStart(duration, selectedTaskId || undefined)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold py-3.5 text-sm shadow-[0_4px_0_#0284c7] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Mulai Fokus Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(activeSession.id, 'COMPLETE')}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold py-3 text-sm shadow-[0_4px_0_#047857] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Selesai Sesi (+15 Poin)
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {activeSession.status === 'ACTIVE' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'PAUSE')}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-extrabold py-2.5 text-xs shadow-[0_4px_0_#b45309] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
                Jeda
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'RESUME')}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold py-2.5 text-xs shadow-[0_4px_0_#0284c7] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Lanjutkan
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => setShowCancelModal((prev) => !prev)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-700 hover:bg-slate-600 text-slate-100 font-extrabold py-2.5 text-xs shadow-[0_4px_0_#1e293b] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              Hentikan
            </button>
          </div>

          {showCancelModal && (
            <div className="rounded-2xl border border-slate-700 bg-slate-800 p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-slate-200">
                Catat alasan berhenti lebih awal:
              </p>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-xs text-white"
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
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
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
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-rose-500 text-white hover:bg-rose-400 cursor-pointer"
                >
                  Konfirmasi
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
