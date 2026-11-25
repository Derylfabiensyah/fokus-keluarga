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
      className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
    >
      <div>
        <h2 className="font-bold text-slate-900">
          Titip Suruhan / Tugas Rumah
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {studentIsFocusing
            ? 'Anak sedang fokus. Suruhan Normal akan otomatis masuk Antrean Jeda tanpa mengganggu belajarnya.'
            : 'Kirim tugas rumah untuk dikerjakan anak.'}
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Judul Suruhan
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Misal: Tolong angkat jemuran / beli galon"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Catatan Tambahan (opsional)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Misal: Dikerjakan nanti pas jam jeda ya"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Prioritas
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPriority('NORMAL')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              priority === 'NORMAL'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Normal (Antrean Jeda)
          </button>
          <button
            type="button"
            onClick={() => setPriority('URGENT')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              priority === 'URGENT'
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Mendesak (Segera)
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Hukuman Jika Tidak Dikerjakan
        </label>
        <div className="grid grid-cols-4 gap-2">
          {[5, 10, 15, 20].map((pts) => (
            <button
              key={pts}
              type="button"
              onClick={() => setPenaltyPoints(pts)}
              className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                penaltyPoints === pts
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white font-semibold py-2.5 text-sm hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
      >
        <Send className="h-4 w-4" />
        {priority === 'URGENT' ? 'Kirim Peringatan Mendesak' : 'Masukkan ke Antrean Jeda'}
      </button>
    </form>
  );
}
