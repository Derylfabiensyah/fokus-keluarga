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
      className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-5 space-y-4"
    >
      <div>
        <h2 className="font-display font-bold text-slate-900 text-base">
          Buat Suruhan Baru
        </h2>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">
          {studentIsFocusing
            ? 'Anak sedang fokus. Suruhan Normal otomatis masuk Antrean Jeda.'
            : 'Kirim tugas rumah untuk dikerjakan anak.'}
        </p>
      </div>

      <div>
        <label className="block text-xs font-extrabold text-slate-700 mb-1">
          Judul Suruhan
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tolong angkat jemuran / beli galon"
          className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
      </div>

      <div>
        <label className="block text-xs font-extrabold text-slate-700 mb-1">
          Catatan Tambahan (opsional)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Dikerjakan nanti pas jam jeda ya"
          className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setPriority('NORMAL')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
            priority === 'NORMAL'
              ? 'bg-sky-500 text-white shadow-[0_4px_0_#0284c7]'
              : 'bg-slate-100 text-slate-700 border-2 border-slate-200 hover:bg-slate-200'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          Normal
        </button>
        <button
          type="button"
          onClick={() => setPriority('URGENT')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
            priority === 'URGENT'
              ? 'bg-rose-500 text-white shadow-[0_4px_0_#be123c]'
              : 'bg-rose-50 text-rose-700 border-2 border-rose-200 hover:bg-rose-100'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Mendesak
        </button>
      </div>

      <div>
        <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
          Hukuman Jika Tidak Dikerjakan
        </label>
        <div className="grid grid-cols-4 gap-2">
          {[5, 10, 15, 20].map((pts) => (
            <button
              key={pts}
              type="button"
              onClick={() => setPenaltyPoints(pts)}
              className={`py-2 rounded-full text-xs font-extrabold transition cursor-pointer ${
                penaltyPoints === pts
                  ? 'bg-rose-500 text-white shadow-[0_2px_0_#be123c]'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 text-xs sm:text-sm shadow-[0_4px_0_#020617] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
      >
        <Send className="h-4 w-4" />
        {priority === 'URGENT'
          ? 'Kirim Peringatan Mendesak'
          : 'Kirim ke Antrean Jeda'}
      </button>
    </form>
  );
}
