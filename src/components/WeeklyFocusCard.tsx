'use client';

import { BarChart3, Target } from 'lucide-react';

export type WeeklyFocusPoint = {
  dateKey: string;
  dayLabel: string;
  minutes: number;
  isToday: boolean;
};

/**
 * 7-day focus bar chart and daily goal indicator for Student and Parent dashboards.
 */
export function WeeklyFocusCard({
  weeklyFocus = [],
  todayFocusMinutes,
  dailyGoalMinutes = 50,
  subtitle = 'Konsistensi belajar Senin–Minggu',
}: {
  weeklyFocus?: WeeklyFocusPoint[];
  todayFocusMinutes: number;
  dailyGoalMinutes?: number;
  subtitle?: string;
}) {
  const days =
    weeklyFocus.length > 0
      ? weeklyFocus
      : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((dayLabel, i) => ({
          dateKey: `fallback-${i}`,
          dayLabel,
          minutes: i === 6 ? todayFocusMinutes : 0,
          isToday: i === 6,
        }));

  const maxMinutes = Math.max(
    dailyGoalMinutes,
    ...days.map((d) => d.minutes),
    25
  );
  const totalWeekMinutes = days.reduce((sum, d) => sum + d.minutes, 0);
  const goalPct = Math.min(
    100,
    Math.round((todayFocusMinutes / Math.max(1, dailyGoalMinutes)) * 100)
  );
  const goalMet = todayFocusMinutes >= dailyGoalMinutes;

  return (
    <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 text-base leading-tight">
              Fokus 7 Hari Terakhir
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full tabular-nums ${
              goalMet
                ? 'bg-[#D1FAE5] border border-[#10B981] text-[#065F46]'
                : 'bg-[#DBEAFE] text-[#1E40AF]'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Target {todayFocusMinutes}/{dailyGoalMinutes}m
          </span>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tabular-nums">
            Total {totalWeekMinutes}m
          </span>
        </div>
      </div>

      {/* Daily target bar */}
      <div className="space-y-1">
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              goalMet ? 'bg-[#10B981]' : 'bg-[#2563EB]'
            }`}
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 tabular-nums">
          <span>
            {goalMet
              ? 'Target harian tercapai — pertahankan streakmu!'
              : `Kurang ${dailyGoalMinutes - todayFocusMinutes} menit lagi untuk target hari ini`}
          </span>
          <span>{goalPct}%</span>
        </div>
      </div>

      {/* 7-Day Proportional Column Chart */}
      <div className="grid grid-cols-7 gap-2 items-end pt-2 h-28">
        {days.map((day) => {
          const heightPct =
            day.minutes > 0
              ? Math.max(18, Math.round((day.minutes / maxMinutes) * 100))
              : 10;
          const reached = day.minutes >= dailyGoalMinutes;
          const barColor =
            day.minutes === 0
              ? 'bg-slate-200'
              : reached
                ? 'bg-[#10B981]'
                : 'bg-[#2563EB]';

          return (
            <div
              key={day.dateKey}
              className="flex flex-col items-center justify-end h-full gap-1.5"
            >
              <span
                className={`text-[10px] font-bold tabular-nums ${
                  day.minutes > 0 ? 'text-slate-700' : 'text-slate-400'
                }`}
              >
                {day.minutes}m
              </span>
              <div className="w-full max-w-[30px] flex-1 flex items-end justify-center">
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 ${barColor} ${
                    day.isToday ? 'ring-2 ring-amber-400 ring-offset-1' : ''
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={`${day.dayLabel}: ${day.minutes} menit`}
                />
              </div>
              <span
                className={`text-[11px] font-bold ${
                  day.isToday
                    ? 'text-[#2563EB] underline decoration-2 underline-offset-2'
                    : 'text-slate-600'
                }`}
              >
                {day.dayLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
