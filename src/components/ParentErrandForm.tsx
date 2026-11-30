'use client';

import { useState } from 'react';
import { Send, AlertTriangle, Clock } from 'lucide-react';

export function ParentErrandForm({
  studentIsFocusing,
  busy,
  onSubmit,
}: {
  studentIsFocusing: boolean;
  busy: boolean;
  onSubmit: (data: {
    title: string;
    note: string;
    priority: 'NORMAL' | 'URGENT';
    penaltyPoints: number;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [priority, setPriority] = useState<'NORMAL' | 'URGENT'>('NORMAL');
  const [penaltyPoints, setPenaltyPoints] = useState<number>(10);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await onSubmit({
      title: title.trim(),
      note: note.trim(),
      priority,
      penaltyPoints,
    });
    setTitle('');
    setNote('');
    setPriority('NORMAL');
    setPenaltyPoints(10);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5 space-y-4"
    >
      <div>
        <h2 className="font-bold text-slate-900 text-base">
          Buat Suruhan Baru
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          {studentIsFocusing
            ? 'Anak sedang fokus. Suruhan Normal otomatis masuk Antrean Jeda.'
            : 'Kirim tugas rumah untuk dikerjakan anak.'}
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Judul Suruhan
        </label>
        <input
          type="text"
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tolong angkat jemuran / beli galon"
          className="w-full rounded-xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Catatan Tambahan (opsional)
        </label>
        <input
          type="text"
          maxLength={240}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Dikerjakan nanti pas jam jeda ya"
          className="w-full rounded-xl border-2 border-slate-200 bg-[#F7F9FC] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setPriority('NORMAL')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-bold transition cursor-pointer ${
            priority === 'NORMAL'
              ? 'bg-blue-600 text-white shadow-[0_4px_0_#1E40AF]'
              : 'bg-[#F7F9FC] text-slate-700 border-2 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          Normal
        </button>
        <button
          type="button"
          onClick={() => setPriority('URGENT')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-bold transition cursor-pointer ${
            priority === 'URGENT'
              ? 'bg-red-600 text-white shadow-[0_4px_0_#991B1B]'
              : 'bg-red-50 text-red-700 border-2 border-red-200 hover:bg-[#FEE2E2]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Mendesak
        </button>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Hukuman Jika Tidak Dikerjakan
        </label>
        <div className="grid grid-cols-4 gap-2">
          {[5, 10, 15, 20].map((pts) => (
            <button
              key={pts}
              type="button"
              onClick={() => setPenaltyPoints(pts)}
              className={`py-2 rounded-full text-xs font-bold tabular-nums transition cursor-pointer ${
                penaltyPoints === pts
                  ? 'bg-red-600 text-white shadow-[0_2px_0_#991B1B]'
                  : 'bg-red-50 border border-red-200 text-[#991B1B] hover:bg-[#FEE2E2]'
              }`}
            >
              -{pts} Poin
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className={`w-full flex items-center justify-center gap-2 rounded-2xl text-white font-bold py-3 text-xs sm:text-sm active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer ${
          priority === 'URGENT'
            ? 'bg-red-600 hover:bg-red-700 shadow-[0_4px_0_#991B1B]'
            : 'bg-blue-600 hover:bg-[#1D4ED8] shadow-[0_4px_0_#1E40AF]'
        }`}
      >
        <Send className="h-4 w-4" />
        {priority === 'URGENT'
          ? 'Kirim Peringatan Mendesak'
          : 'Kirim ke Antrean Jeda'}
      </button>
    </form>
  );
}
