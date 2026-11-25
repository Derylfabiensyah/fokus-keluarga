'use client';

import { useState } from 'react';
import { ListChecks, Plus, Trash2, CheckSquare, Square } from 'lucide-react';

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

export function MicroTaskList({
  tasks,
  busy,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
  onToggleStep,
}: {
  tasks: StudyTaskItem[];
  busy: boolean;
  onCreateTask: (title: string, steps: string[]) => Promise<void>;
  onToggleTask: (taskId: string, isDone: boolean) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onToggleStep: (taskId: string, stepId: string, isDone: boolean) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [stepsText, setStepsText] = useState('');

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
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-2">
        <ListChecks className="h-5 w-5 text-emerald-600" />
        <div>
          <h2 className="font-bold text-slate-900">
            Pemecah Tugas (Anti-Malas)
          </h2>
          <p className="text-xs text-slate-500">
            Pecah tugas besar jadi langkah kecil supaya ringan untuk dimulai.
          </p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="space-y-2.5 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul tugas (mis. Tugas Basis Data)"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <textarea
          rows={2}
          value={stepsText}
          onChange={(e) => setStepsText(e.target.value)}
          placeholder="Langkah kecil (1 baris per langkah, mis.&#10;Buka file modul 5 menit&#10;Buat ERD 3 tabel utama)"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Tugas &amp; Langkah Kecil
        </button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">
            Belum ada tugas belajar. Tambahkan satu tugas kecil untuk mulai!
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-xl border p-3.5 space-y-2.5 ${
                task.isDone
                  ? 'bg-slate-50 border-slate-200 opacity-70'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id, !task.isDone)}
                  className="flex items-center gap-2 text-left cursor-pointer"
                >
                  {task.isDone ? (
                    <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`text-sm font-semibold ${
                      task.isDone ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Hapus tugas"
                  onClick={() => onDeleteTask(task.id)}
                  className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {task.steps.length > 0 && (
                <div className="pl-6 space-y-1.5">
                  {task.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onToggleStep(task.id, step.id, !step.isDone)}
                      className="flex items-center gap-2 w-full text-left text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      {step.isDone ? (
                        <CheckSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className={step.isDone ? 'line-through text-slate-400' : ''}>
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
