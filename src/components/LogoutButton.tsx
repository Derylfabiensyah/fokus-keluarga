'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';

/**
 * Icon-only navbar logout button with an inline confirmation dialog.
 */
export function LogoutButton({
  onConfirm,
}: {
  onConfirm: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    try {
      await onConfirm();
    } finally {
      setPending(false);
      setOpen(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Keluar akun"
        title="Keluar akun"
        onClick={() => setOpen(true)}
        className="h-8 w-8 mobile-land:h-7 mobile-land:w-7 rounded-full border-2 border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:border-red-300 hover:text-red-600 inline-flex items-center justify-center cursor-pointer transition shrink-0"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi keluar akun"
          onClick={() => !pending && setOpen(false)}
          className="fixed inset-0 z-50 bg-[#16222B]/55 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_6px_0_#cbd5e1] p-5 space-y-3.5"
          >
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">
                Keluar dari Akun?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Kamu perlu masuk kembali untuk melanjutkan sesi atau memantau
                ruang keluarga.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 text-xs font-bold cursor-pointer transition disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => void handleConfirm()}
                className="rounded-xl bg-[#EF4444] hover:bg-red-600 text-white py-2 text-xs font-bold shadow-[0_3px_0_#B91C1C] cursor-pointer transition disabled:opacity-60"
              >
                {pending ? 'Keluar...' : 'Ya, Keluar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
