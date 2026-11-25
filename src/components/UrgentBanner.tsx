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
    <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-600 text-white">
              Mendesak dari Orang Tua
            </span>
          </div>
          <div className="mt-2 space-y-2">
            {urgentErrands.map((errand) => (
              <div
                key={errand.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white rounded-xl p-3 border border-red-200"
              >
                <div>
                  <p className="font-semibold text-slate-900 text-sm">
                    {errand.title}
                  </p>
                  {errand.note && (
                    <p className="text-xs text-slate-600 mt-0.5">
                      {errand.note}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onMarkDone(errand.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Tandai Selesai (+10 poin)
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasActiveSession && (
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onPauseForUrgent}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold hover:bg-red-700 disabled:opacity-60 transition cursor-pointer"
          >
            <PauseCircle className="h-4 w-4" />
            Jeda Sesi &amp; Kerjakan Sekarang (Tanpa Penalti)
          </button>
        </div>
      )}
    </div>
  );
}
