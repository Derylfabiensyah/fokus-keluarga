export type PointEventType = 'FOCUS_COMPLETE' | 'ERRAND_COMPLETE';

const EVENT_POINTS: Record<PointEventType, number> = {
  FOCUS_COMPLETE: 15,
  ERRAND_COMPLETE: 10,
};

function toUtcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) /
      86_400_000
  );
}

export function calculatePointsAndStreak(input: {
  currentPoints: number;
  currentStreak: number;
  lastCompletedDate: Date | null;
  now: Date;
  event: PointEventType;
}): { points: number; streak: number; lastCompletedDate: Date } {
  const points = input.currentPoints + EVENT_POINTS[input.event];
  const todayDay = toUtcDayNumber(input.now);

  if (!input.lastCompletedDate) {
    return {
      points,
      streak: Math.max(1, input.currentStreak),
      lastCompletedDate: input.now,
    };
  }

  const lastDay = toUtcDayNumber(input.lastCompletedDate);
  const diffDays = todayDay - lastDay;

  let streak = input.currentStreak;
  if (diffDays === 1) {
    streak = input.currentStreak + 1;
  } else if (diffDays > 1) {
    streak = 1;
  } else if (streak === 0) {
    streak = 1;
  }

  return {
    points,
    streak,
    lastCompletedDate: input.now,
  };
}
