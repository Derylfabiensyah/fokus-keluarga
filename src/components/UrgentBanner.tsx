'use client';

import { AlertTriangle, CheckCircle2, PauseCircle } from 'lucide-react';

export type ErrandItem = {
  id: string;
  title: string;
  note: string | null;
  priority: 'NORMAL' | 'URGENT';
  status: 'QUEUED' | 'DONE' | 'MISSED';
  penaltyPoints?: number;
  createdAt: string;
  createdBy?: { id: string; name: string };
};

export function UrgentBanner({
  urgentErrands,
  hasActiveSession,
  busy,
  onPauseForUrgent,
  onMarkDone,
}: {
  urgentErrands: ErrandItem[];
  hasActiveSession: boolean;
  busy: boolean;
  onPauseForUrgent: () => void;
  onMarkDone: (errandId: string) => void;
}) {
  if (urgentErrands.length === 0) return null;

  return (
    <div className="rounded-[22px] border-2 border-red-300 bg-white shadow-[0_5px_0_#FECACA] p-4 sm:p-5 space-y-3">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-red-100 text-red-700">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              Mendesak • Orang Tua
            </span>
            {hasActiveSession && (
              <button
                type="button"
                disabled={busy}
                onClick={onPauseForUrgent}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-[0_3px_0_#991B1B] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
              >
                <PauseCircle className="h-3.5 w-3.5" />
                Jeda Sesi (Tanpa Penalti)
              </button>
            )}
          </div>

          <div className="space-y-2">
            {urgentErrands.map((errand) => (
              <div
                key={errand.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-red-50 rounded-2xl p-3 border border-red-200/70"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm sm:text-base">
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
                  disabled={busy}
                  onClick={() => onMarkDone(errand.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-[0_3px_0_#047857] active:translate-y-0.5 disabled:opacity-60 transition shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Selesai (+10)
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
