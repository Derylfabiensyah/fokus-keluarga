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
    <div className="rounded-[22px] bg-white border-2 border-[#9BB4D0] shadow-[0_5px_0_#9BB4D0] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-[#D5DAE1] text-[#658ABB] flex items-center justify-center shrink-0">
            <ListChecks className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-[#162221] text-base leading-tight">
              Pemecah Tugas
            </h2>
            <p className="text-[11px] font-semibold text-[#52636E]">
              Anti-malas langkah kecil
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#D5DAE1] text-[#658ABB] whitespace-nowrap">
            {completedTasks}/{tasks.length}
          </span>
          {completedTasks > 0 && onClearCompleted && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onClearCompleted()}
              title="Hapus semua tugas yang sudah selesai"
              className="inline-flex items-center gap-1 rounded-xl bg-[#EEF1F6] hover:bg-[#D5DAE1] border border-[#9BB4D0] text-[#52636E] hover:text-[#162221] px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Trash2 className="h-3 w-3" />
              Bersihkan Selesai
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#658ABB] hover:bg-[#52636E] text-white px-3 py-1.5 text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] active:translate-y-0.5 transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            {showForm ? 'Tutup' : 'Baru'}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-2.5 bg-[#EEF1F6] rounded-2xl p-3.5 border-2 border-[#9BB4D0]"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul tugas (mis. Tugas Basis Data)"
            className="w-full rounded-xl border-2 border-[#9BB4D0] bg-white px-3 py-2 text-xs font-semibold text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
          />
          <textarea
            rows={2}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            placeholder="Langkah kecil (1 baris per langkah)"
            className="w-full rounded-xl border-2 border-[#9BB4D0] bg-white px-3 py-2 text-xs font-medium text-[#162221] placeholder:text-[#52636E] focus:outline-none focus:ring-2 focus:ring-[#658ABB]"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#658ABB] text-white py-2 text-xs font-extrabold shadow-[0_3px_0_#2E3B3C] hover:bg-[#52636E] disabled:opacity-60 transition cursor-pointer"
          >
            Simpan Tugas &amp; Langkah Kecil
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        {tasks.length === 0 ? (
          <p className="text-xs font-semibold text-[#52636E] text-center py-4">
            Belum ada tugas belajar. Klik &ldquo;Baru&rdquo; untuk memulai!
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-2xl border-2 p-3 space-y-2 transition ${
                task.isDone
                  ? 'bg-[#D5DAE1]/70 border-[#9BB4D0] opacity-85'
                  : 'bg-[#EEF1F6] border-[#9BB4D0]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id, !task.isDone)}
                  className="flex items-center gap-2 text-left cursor-pointer"
                >
                  {task.isDone ? (
                    <CheckSquare className="h-4 w-4 text-[#658ABB] shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-[#52636E] shrink-0" />
                  )}
                  <span
                    className={`text-xs sm:text-sm font-extrabold ${
                      task.isDone
                        ? 'line-through text-[#658ABB]'
                        : 'text-[#162221]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Hapus tugas"
                  onClick={() => onDeleteTask(task.id)}
                  className="text-[#52636E] hover:text-[#162221] p-0.5 cursor-pointer"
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
                          ? 'bg-[#D5DAE1] border-[#9BB4D0] text-[#658ABB] font-bold'
                          : 'bg-white border-[#9BB4D0] text-[#162221] font-semibold hover:border-[#658ABB]'
                      }`}
                    >
                      {step.isDone ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[#658ABB] shrink-0" />
                      ) : (
                        <Square className="h-3.5 w-3.5 text-[#52636E] shrink-0" />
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
