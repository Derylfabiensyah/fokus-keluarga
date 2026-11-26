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
      className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-5 space-y-4"
    >
      <div>
        <h2 className="font-display font-bold text-[#162221] text-base">
          Buat Suruhan Baru
        </h2>
        <p className="text-xs font-semibold text-[#52636E] mt-0.5">
          {studentIsFocusing
            ? 'Anak sedang fokus. Suruhan Normal otomatis masuk Antrean Jeda.'
            : 'Kirim tugas rumah untuk dikerjakan anak.'}
        </p>
      </div>

      <div>
        <label className="block text-xs font-extrabold text-[#162221] mb-1">
          Judul Suruhan
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tolong angkat jemuran / beli galon"
          className="w-full rounded-xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3.5 py-2.5 text-xs font-semibold text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
        />
      </div>

      <div>
        <label className="block text-xs font-extrabold text-[#162221] mb-1">
          Catatan Tambahan (opsional)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Dikerjakan nanti pas jam jeda ya"
          className="w-full rounded-xl border-2 border-[#9BB4D0] bg-[#EEF1F6] px-3.5 py-2.5 text-xs font-semibold text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setPriority('NORMAL')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
            priority === 'NORMAL'
              ? 'bg-[#658ABB] text-white shadow-[0_4px_0_#2E3B3C]'
              : 'bg-[#EEF1F6] text-[#162221] border-2 border-[#9BB4D0] hover:bg-[#D5DAE1]'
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
              ? 'bg-[#52636E] text-white shadow-[0_4px_0_#2E3B3C]'
              : 'bg-[#EEF1F6] text-[#52636E] border-2 border-[#9BB4D0] hover:bg-[#D5DAE1]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Mendesak
        </button>
      </div>

      <div>
        <label className="block text-xs font-extrabold text-[#162221] mb-1.5">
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
                  ? 'bg-[#52636E] text-white shadow-[0_2px_0_#2E3B3C]'
                  : 'bg-[#EEF1F6] text-[#52636E] hover:bg-[#D5DAE1]'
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
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#162221] hover:bg-[#2E3B3C] text-white font-extrabold py-3 text-xs sm:text-sm shadow-[0_4px_0_#52636E] active:translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
      >
        <Send className="h-4 w-4" />
        {priority === 'URGENT'
          ? 'Kirim Peringatan Mendesak'
          : 'Kirim ke Antrean Jeda'}
      </button>
    </form>
  );
}
