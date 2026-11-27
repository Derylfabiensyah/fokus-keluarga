export type FocusSessionStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

export type DerivedStudentStatus =
  | 'FOCUSING'
  | 'PAUSED'
  | 'REWARD_ACTIVE'
  | 'AVAILABLE'
  | 'OFFLINE';

const OFFLINE_THRESHOLD_MS = 5 * 60 * 1000;

export function deriveStudentStatus(
  session: { status: FocusSessionStatus; endsAt: Date } | null,
  lastActiveAt: Date | null,
  now: Date,
  activeRewardClaim?: { status: string; endsAt: Date | null } | null
): DerivedStudentStatus {
  if (session?.status === 'ACTIVE' && session.endsAt.getTime() > now.getTime()) {
    return 'FOCUSING';
  }
  if (session?.status === 'PAUSED') {
    return 'PAUSED';
  }
  if (
    activeRewardClaim?.status === 'ACTIVE' &&
    activeRewardClaim.endsAt &&
    activeRewardClaim.endsAt.getTime() > now.getTime()
  ) {
    return 'REWARD_ACTIVE';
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

/**
 * Computes actual elapsed focus duration and strict Opsi-1 reward eligibility.
 * Requires reaching 00:00 or completing >= 80% of target (and >= 5 actual minutes).
 */
export function evaluateSessionCompletion(
  session: {
    status: 'ACTIVE' | 'PAUSED';
    durationMinutes: number;
    endsAt: Date;
    remainingSeconds: number;
  },
  now: Date
): {
  actualMinutes: number;
  elapsedSeconds: number;
  plannedSeconds: number;
  eligibleForReward: boolean;
} {
  const plannedSeconds = Math.max(0, session.durationMinutes * 60);
  const currentRemaining =
    session.status === 'PAUSED'
      ? Math.max(0, session.remainingSeconds)
      : Math.max(0, Math.ceil((session.endsAt.getTime() - now.getTime()) / 1000));

  const elapsedSeconds = Math.max(0, plannedSeconds - currentRemaining);
  const actualMinutes = Math.min(
    session.durationMinutes,
    Math.floor(elapsedSeconds / 60)
  );

  const minRequiredSeconds = Math.min(
    plannedSeconds,
    Math.max(300, Math.ceil(plannedSeconds * 0.8))
  );
  const eligibleForReward =
    plannedSeconds > 0 &&
    (currentRemaining === 0 || elapsedSeconds >= minRequiredSeconds);

  return {
    actualMinutes,
    elapsedSeconds,
    plannedSeconds,
    eligibleForReward,
  };
}
