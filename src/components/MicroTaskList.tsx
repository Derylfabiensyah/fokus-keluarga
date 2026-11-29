'use client';

import { useState } from 'react';
import {
  ListChecks,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';
import { Mascot3DStage } from '@/components/FocusBuddyMascot';

export type MicroStepItem = {
  id: string;
  title: string;
  isDone: boolean;
  order: number;
};

export type StudyTaskItem = {
  id: string;
  title: string;
  isDone: boolean;
  steps: MicroStepItem[];
};

const QUICK_TASK_TEMPLATES = [
  {
    label: 'PR Matematika',
    title: 'Kerjakan PR Matematika',
    steps: [
      'Baca catatan rumus utama 5 menit',
      'Kerjakan 3 soal mudah lebih dulu',
      'Periksa ulang jawaban soal tersulit',
    ],
  },
  {
    label: 'Baca & Rangkum Bab',
    title: 'Baca & Rangkum Materi',
    steps: [
      'Tandai poin penting tiap subbab',
      'Tulis ringkasan 5 kalimat di buku',
    ],
  },
  {
    label: 'Latihan Ujian',
    title: 'Latihan Soal Persiapan Ujian',
    steps: [
      'Kerjakan 1 paket latihan tanpa lihat catatan',
      'Evaluasi soal yang masih keliru',
    ],
  },
];

export function MicroTaskList({
  tasks,
  busy,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
  onToggleStep,
  onClearCompleted,
}: {
  tasks: StudyTaskItem[];
  busy: boolean;
  onCreateTask: (title: string, steps: string[]) => Promise<void>;
  onToggleTask: (taskId: string, isDone: boolean) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onToggleStep: (taskId: string, stepId: string, isDone: boolean) => Promise<void>;
  onClearCompleted?: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [showForm, setShowForm] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    await onCreateTask(title.trim(), steps);
    setTitle('');
    setStepsText('');
    setShowForm(false);
  }

  const completedTasks = tasks.filter((t) => t.isDone).length;

  return (
    <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
            <ListChecks className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 text-base leading-tight">
              Pemecah Tugas
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Anti-malas langkah kecil
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1E40AF] tabular-nums whitespace-nowrap">
            {completedTasks}/{tasks.length}
          </span>
          {completedTasks > 0 && onClearCompleted && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onClearCompleted()}
              title="Hapus semua tugas yang sudah selesai"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-600 hover:text-red-700 px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Trash2 className="h-3 w-3" />
              Bersihkan Selesai
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white px-3 py-1.5 text-xs font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            {showForm ? 'Tutup' : 'Baru'}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-2.5 bg-[#F7F9FC] rounded-2xl p-3.5 border border-slate-200/70"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul tugas (mis. Tugas Basis Data)"
            className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <textarea
            rows={2}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            placeholder="Langkah kecil (1 baris per langkah)"
            className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white py-2 text-xs font-bold shadow-[0_3px_0_#1E40AF] disabled:opacity-60 transition cursor-pointer"
          >
            Simpan Tugas &amp; Langkah Kecil
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        {tasks.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-4 text-center space-y-2.5">
            <Mascot3DStage
              size={104}
              darkSurface={false}
              className="w-[104px] h-auto mx-auto"
            />
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E40AF] bg-[#DBEAFE] px-3 py-1 rounded-full">
              <Sparkles className="h-3.5 w-3.5" />
              Mulai Cepat dengan 1 Klik
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Belum ada tugas belajar. Pilih template di bawah atau klik{' '}
              <strong className="text-slate-900">+ Baru</strong> untuk membuat
              sendiri:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_TASK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  disabled={busy}
                  onClick={() => void onCreateTask(tpl.title, tpl.steps)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#DBEAFE] border border-slate-300 hover:border-[#2563EB] text-xs font-bold text-slate-700 hover:text-[#1E40AF] transition cursor-pointer disabled:opacity-60"
                >
                  <Plus className="h-3 w-3" />
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-2xl border p-3 space-y-2 transition ${
                task.isDone
                  ? 'bg-emerald-100/70 border-emerald-200/60'
                  : 'bg-slate-50/70 border-slate-200/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id, !task.isDone)}
                  className="flex items-center gap-2 text-left cursor-pointer"
                >
                  {task.isDone ? (
                    <CheckSquare className="h-4 w-4 text-[#10B981] shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`text-sm font-bold ${
                      task.isDone
                        ? 'line-through text-[#065F46]'
                        : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Hapus tugas"
                  onClick={() => onDeleteTask(task.id)}
                  className="text-slate-400 hover:text-[#EF4444] p-0.5 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {task.steps.length > 0 && (
                <div className="pl-5 space-y-1.5">
                  {task.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onToggleStep(task.id, step.id, !step.isDone)}
                      className={`flex items-center gap-2 w-full text-left text-xs rounded-xl px-2.5 py-1.5 border transition cursor-pointer ${
                        step.isDone
                          ? 'bg-emerald-100/70 border-emerald-200/60 text-[#065F46] font-bold'
                          : 'bg-white border-slate-200 text-slate-700 font-medium hover:border-[#2563EB]'
                      }`}
                    >
                      {step.isDone ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                      ) : (
                        <Square className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className={step.isDone ? 'line-through' : ''}>
                        {step.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
