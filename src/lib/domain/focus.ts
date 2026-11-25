export type FocusSessionStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

export type DerivedStudentStatus = 'FOCUSING' | 'PAUSED' | 'AVAILABLE' | 'OFFLINE';

const OFFLINE_THRESHOLD_MS = 5 * 60 * 1000;

export function deriveStudentStatus(
  session: { status: FocusSessionStatus; endsAt: Date } | null,
  lastActiveAt: Date | null,
  now: Date
): DerivedStudentStatus {
  if (session?.status === 'ACTIVE' && session.endsAt.getTime() > now.getTime()) {
    return 'FOCUSING';
  }
  if (session?.status === 'PAUSED') {
    return 'PAUSED';
  }
  if (!lastActiveAt || now.getTime() - lastActiveAt.getTime() > OFFLINE_THRESHOLD_MS) {
    return 'OFFLINE';
  }
  return 'AVAILABLE';
}

export function pauseFocusSession(
  session: { status: 'ACTIVE'; endsAt: Date },
  now: Date
): { status: 'PAUSED'; pausedAt: Date; remainingSeconds: number } {
  const remainingSeconds = Math.max(
    0,
    Math.ceil((session.endsAt.getTime() - now.getTime()) / 1000)
  );
  return {
    status: 'PAUSED',
    pausedAt: now,
    remainingSeconds,
  };
}

export function resumeFocusSession(
  session: { status: 'PAUSED'; remainingSeconds: number },
  now: Date
): { status: 'ACTIVE'; pausedAt: null; endsAt: Date } {
  const endsAt = new Date(now.getTime() + session.remainingSeconds * 1000);
  return {
    status: 'ACTIVE',
    pausedAt: null,
    endsAt,
  };
}
