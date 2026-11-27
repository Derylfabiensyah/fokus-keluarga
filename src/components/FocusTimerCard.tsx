'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Play,
  Pause,
  Check,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FocusBuddyMascot } from '@/components/FocusBuddyMascot';
import {
  getChimeMuted,
  setChimeMuted,
  subscribeChimeMuted,
  unlockChimeAudio,
  playCompletionChime,
} from '@/lib/chime';

export type ActiveSessionData = {
  id: string;
  status: 'ACTIVE' | 'PAUSED';
  durationMinutes: number;
  remainingSeconds: number;
  endsAt: string;
  task?: { id: string; title: string } | null;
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
  busy,
  onStart,
  onAction,
  celebrationEvent,
  onPointsFloat,
  onOpenSummaryModal,
  onCelebrationDone,
  restPresetTrigger,
}: {
  activeSession: ActiveSessionData | null;
  busy: boolean;
  onStart: (durationMinutes: number, focusTitle?: string) => Promise<void>;
  onAction: (
    sessionId: string,
    action: 'PAUSE' | 'RESUME' | 'COMPLETE' | 'CANCEL',
    cancelReason?: string
  ) => Promise<void>;
  celebrationEvent?: { id: number; pointsAwarded: number } | null;
  onPointsFloat?: () => void;
  onOpenSummaryModal?: () => void;
  onCelebrationDone?: () => void;
  restPresetTrigger?: number;
}) {
  const [duration, setDuration] = useState<number>(25);
  const [prevRestTrigger, setPrevRestTrigger] = useState(restPresetTrigger);
  if (restPresetTrigger !== prevRestTrigger) {
    setPrevRestTrigger(restPresetTrigger);
    if (restPresetTrigger && restPresetTrigger > 0) {
      setDuration(5);
    }
  }
  const [focusTitle, setFocusTitle] = useState('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(DISTRACTION_REASONS[0]);
  const muted = useSyncExternalStore(
    subscribeChimeMuted,
    getChimeMuted,
    () => false
  );
  const [celebrating, setCelebrating] = useState(false);
  const [showFloatingPoints, setShowFloatingPoints] = useState(false);
  const [hopMascot, setHopMascot] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const autoCompletedIdRef = useRef<string | null>(null);
  const playedCelebrationIdRef = useRef<number | null>(null);
  const onPointsFloatRef = useRef(onPointsFloat);
  const onOpenSummaryModalRef = useRef(onOpenSummaryModal);
  const onCelebrationDoneRef = useRef(onCelebrationDone);

  useEffect(() => {
    onPointsFloatRef.current = onPointsFloat;
    onOpenSummaryModalRef.current = onOpenSummaryModal;
    onCelebrationDoneRef.current = onCelebrationDone;
  }, [onPointsFloat, onOpenSummaryModal, onCelebrationDone]);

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

  useEffect(() => {
    if (
      activeSession?.status === 'ACTIVE' &&
      remainingSeconds === 0 &&
      !busy &&
      autoCompletedIdRef.current !== activeSession.id
    ) {
      autoCompletedIdRef.current = activeSession.id;
      void onAction(activeSession.id, 'COMPLETE');
    }
  }, [activeSession, remainingSeconds, busy, onAction]);

  useEffect(() => {
    if (!celebrationEvent || playedCelebrationIdRef.current === celebrationEvent.id) {
      return;
    }

    const tStart = window.setTimeout(() => {
      playedCelebrationIdRef.current = celebrationEvent.id;
      playCompletionChime();
      setCelebrating(true);
    }, 0);

    const tConfetti = window.setTimeout(() => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const rect = cardRef.current?.getBoundingClientRect();
      const origin = rect
        ? {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          }
        : { x: 0.5, y: 0.5 };
      void import('canvas-confetti').then((mod) => {
        const confetti = mod.default;
        confetti({
          particleCount: 60,
          spread: 60,
          origin,
          colors: ['#2563EB', '#F59E0B', '#10B981'],
          disableForReducedMotion: true,
        });
      });
    }, 200);

    const tFloat = window.setTimeout(() => {
      setShowFloatingPoints(true);
      setHopMascot(true);
      onPointsFloatRef.current?.();
    }, 600);

    const tModal = window.setTimeout(() => {
      onOpenSummaryModalRef.current?.();
    }, 1400);

    const tEnd = window.setTimeout(() => {
      setCelebrating(false);
      setShowFloatingPoints(false);
      setHopMascot(false);
      onCelebrationDoneRef.current?.();
    }, 2200);

    return () => {
      window.clearTimeout(tStart);
      window.clearTimeout(tConfetti);
      window.clearTimeout(tFloat);
      window.clearTimeout(tModal);
      window.clearTimeout(tEnd);
      setCelebrating(false);
      setShowFloatingPoints(false);
      setHopMascot(false);
    };
  }, [celebrationEvent]);

  const totalSeconds = activeSession
    ? Math.max(1, activeSession.durationMinutes * 60)
    : Math.max(1, duration * 60);
  const progress = Math.min(1, Math.max(0, remainingSeconds / totalSeconds));
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const minRequiredSeconds = Math.min(
    totalSeconds,
    Math.max(300, Math.ceil(totalSeconds * 0.8))
  );
  const eligibleForReward =
    remainingSeconds === 0 || elapsedSeconds >= minRequiredSeconds;

  return (
    <div
      ref={cardRef}
      className="relative rounded-[24px] mobile-land:rounded-[18px] bg-[#16222B] border-2 border-[#2563EB]/60 shadow-[0_6px_0_#1E3A5F] mobile-land:shadow-[0_4px_0_#1E3A5F] p-5 mobile-land:p-3 text-white space-y-4 mobile-land:space-y-2 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`mobile-land:hidden shrink-0 ${hopMascot ? 'animate-mascot-hop' : ''}`}>
            <FocusBuddyMascot size={48} darkBg />
          </div>
          <div className={`hidden mobile-land:block shrink-0 ${hopMascot ? 'animate-mascot-hop' : ''}`}>
            <FocusBuddyMascot size={34} darkBg />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-base mobile-land:text-xs text-white truncate">
              Kancil &amp; Semut
            </h2>
            <p className="text-xs mobile-land:text-[10px] font-medium text-blue-300 truncate">
              Tersinkron ke HP Orang Tua
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setChimeMuted(!muted);
            }}
            aria-label={
              muted ? 'Nyalakan suara chime selesai' : 'Matikan suara chime selesai'
            }
            title={muted ? 'Suara chime mati' : 'Suara chime aktif'}
            className="p-1.5 rounded-full bg-[#1F2F3D] hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>

          <span
            className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full transition-colors duration-500 ${
              celebrating
                ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                : activeSession?.status === 'ACTIVE'
                  ? 'bg-blue-500/25 border border-blue-400/40 text-blue-200'
                  : activeSession?.status === 'PAUSED'
                    ? 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                    : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
            }`}
          >
            {celebrating
              ? 'SELESAI'
              : activeSession?.status === 'ACTIVE'
                ? 'AKTIF'
                : activeSession?.status === 'PAUSED'
                  ? 'JEDA'
                  : 'SIAP'}
          </span>
        </div>
      </div>

      {/* Centered vertical Ring + Task info across all viewports */}
      <div className="flex flex-col items-center justify-center gap-3 mobile-land:gap-1.5 py-1 mobile-land:py-0">
        <div className="relative w-[176px] h-[176px] mobile-land:w-[104px] mobile-land:h-[104px] shrink-0 flex items-center justify-center">
          {showFloatingPoints && (
            <div className="pointer-events-none absolute -top-2 left-1/2 z-20 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-xs font-extrabold shadow-sm animate-float-points tabular-nums whitespace-nowrap">
              +{celebrationEvent?.pointsAwarded ?? 15} Poin
            </div>
          )}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#1F2F3D"
              strokeWidth="16"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={
                celebrating
                  ? '#10B981'
                  : activeSession?.status === 'PAUSED'
                    ? '#F59E0B'
                    : activeSession?.status === 'ACTIVE'
                      ? '#2563EB'
                      : '#10B981'
              }
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={celebrating ? 0 : strokeDashoffset}
              className="transition-all transition-colors duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {celebrating ? (
              <>
                <Check
                  className="h-14 w-14 mobile-land:h-9 mobile-land:w-9 text-[#10B981] animate-check-fade"
                  strokeWidth={3}
                  aria-label="Sesi fokus selesai"
                />
                <span className="text-[11px] mobile-land:text-[9px] font-bold text-emerald-300 mt-0.5 mobile-land:mt-0">
                  Selesai!
                </span>
              </>
            ) : (
              <>
                <span className="font-display text-4xl mobile-land:text-2xl font-semibold tracking-tight text-white tabular-nums">
                  {formatCountdown(remainingSeconds)}
                </span>
                <span className="text-[11px] mobile-land:text-[9px] font-medium text-slate-300 mt-0.5 mobile-land:mt-0">
                  {activeSession?.status === 'PAUSED'
                    ? 'Dijeda sementara'
                    : activeSession
                      ? 'Sisa waktu'
                      : 'Menit fokus'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="text-center space-y-1 mobile-land:space-y-0.5 min-w-0 w-full">
          <p className="font-bold text-base mobile-land:text-xs text-white leading-snug truncate">
            {activeSession
              ? activeSession.task?.title ?? 'Sesi Fokus Umum'
              : 'Atur Durasi & Fokus'}
          </p>
          <p className="text-xs mobile-land:text-[10px] font-medium text-slate-300 tabular-nums">
            {activeSession?.status === 'ACTIVE'
              ? `Selesai ${new Date(activeSession.endsAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })} • +15 Poin`
              : 'Selesai sesi +15 Poin'}
          </p>

          {!activeSession && (
            <div className="flex flex-wrap mobile-land:flex-nowrap items-center justify-center gap-1.5 mobile-land:gap-1 pt-1 mobile-land:pt-1">
              {[15, 25, 45, 60].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDuration(preset)}
                  className={`px-2.5 py-1 mobile-land:px-2 mobile-land:py-0.5 rounded-full text-[11px] mobile-land:text-[10px] font-bold tabular-nums transition cursor-pointer shrink-0 ${
                    duration === preset
                      ? 'bg-blue-600 text-white shadow-[0_2px_0_#1E40AF]'
                      : 'bg-[#1F2F3D] text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {preset}m
                </button>
              ))}
              <div className="inline-flex items-center rounded-full border border-slate-600 bg-[#1F2F3D] px-2 py-1 mobile-land:py-0.5 shrink-0 focus-within:ring-2 focus-within:ring-[#2563EB]">
                <input
                  type="number"
                  aria-label="Durasi kustom dalam menit"
                  min={5}
                  max={180}
                  value={duration}
                  onChange={(e) =>
                    setDuration(
                      Math.min(180, Math.max(5, Number(e.target.value) || 25))
                    )
                  }
                  className="w-8 mobile-land:w-7 bg-transparent text-[11px] mobile-land:text-[10px] text-center font-bold text-white tabular-nums focus:outline-none"
                />
                <span className="text-[10px] font-bold text-slate-300 pr-0.5">
                  m
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {!activeSession ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            unlockChimeAudio();
            await onStart(duration, focusTitle.trim() || undefined);
            setFocusTitle('');
          }}
          className="space-y-2.5 mobile-land:space-y-2"
        >
          <input
            type="text"
            value={focusTitle}
            onChange={(e) => setFocusTitle(e.target.value)}
            maxLength={120}
            aria-label="Judul fokus belajar"
            placeholder="Mau fokus apa sekarang? (opsional)"
            className="w-full rounded-xl border border-slate-600 bg-[#1F2F3D] px-3 py-2 mobile-land:py-1.5 text-xs mobile-land:text-[11px] font-medium text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/40"
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-2xl mobile-land:rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-3 mobile-land:py-2 text-sm mobile-land:text-xs shadow-[0_4px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Mulai Fokus Sekarang
          </button>
        </form>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(activeSession.id, 'COMPLETE')}
            className={`w-full flex items-center justify-center gap-2 rounded-2xl mobile-land:rounded-xl font-bold py-2.5 mobile-land:py-2 text-sm mobile-land:text-xs active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer ${
              eligibleForReward
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_4px_0_#047857]'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 shadow-[0_3px_0_#0F172A]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {eligibleForReward
              ? 'Selesai Sesi (+15 Poin)'
              : `Selesai Lebih Awal (${elapsedMinutes}m • Tanpa Poin)`}
          </button>
          {!eligibleForReward && (
            <p className="text-[11px] mobile-land:text-[10px] text-center text-slate-400 leading-snug">
              Capai ≥80% durasi (min. 5m) untuk dapat +15 Poin &amp; Streak
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            {activeSession.status === 'ACTIVE' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'PAUSE')}
                className="flex items-center justify-center gap-1.5 rounded-2xl mobile-land:rounded-xl bg-[#FEF3C7] hover:bg-amber-200 text-[#92400E] font-bold py-2 mobile-land:py-1.5 text-xs shadow-[0_3px_0_#D97706] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
                Jeda
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(activeSession.id, 'RESUME')}
                className="flex items-center justify-center gap-1.5 rounded-2xl mobile-land:rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white font-bold py-2 mobile-land:py-1.5 text-xs shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Lanjutkan
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => setShowCancelModal((prev) => !prev)}
              className="flex items-center justify-center gap-1.5 rounded-2xl mobile-land:rounded-xl bg-[#1F2F3D] hover:bg-red-950/60 text-slate-200 hover:text-red-200 font-bold py-2 mobile-land:py-1.5 text-xs shadow-[0_3px_0_#0F172A] border border-slate-700 hover:border-red-500/60 active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              Hentikan
            </button>
          </div>

          {showCancelModal && (
            <div className="rounded-xl border border-red-500/40 bg-[#1F2F3D] p-3 space-y-2">
              <p className="text-[11px] font-bold text-slate-200">
                Catat alasan berhenti lebih awal:
              </p>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-lg border border-slate-600 bg-[#16222B] px-2.5 py-1.5 text-xs text-white"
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
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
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
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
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
