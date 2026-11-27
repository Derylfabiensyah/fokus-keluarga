import { describe, it, expect } from 'vitest';
import {
  deriveStudentStatus,
  pauseFocusSession,
  resumeFocusSession,
  evaluateSessionCompletion,
} from '@/lib/domain/focus';
import { calculatePointsAndStreak } from '@/lib/domain/points';
import {
  detectDurationMinutesFromTitle,
  getRemainingRewardSeconds,
} from '@/lib/domain/reward-duration';

describe('focus domain logic', () => {
  const now = new Date('2026-12-01T10:00:00Z');

  it('returns FOCUSING while ACTIVE session has not expired', () => {
    const endsAt = new Date('2026-12-01T10:15:00Z');
    expect(deriveStudentStatus({ status: 'ACTIVE', endsAt }, now, now)).toBe(
      'FOCUSING'
    );
  });

  it('falls back to AVAILABLE or OFFLINE when ACTIVE session endsAt has passed', () => {
    const expired = new Date('2026-12-01T09:50:00Z');
    const recentActive = new Date('2026-12-01T09:58:00Z');
    const staleActive = new Date('2026-12-01T09:50:00Z');
    expect(
      deriveStudentStatus({ status: 'ACTIVE', endsAt: expired }, recentActive, now)
    ).toBe('AVAILABLE');
    expect(
      deriveStudentStatus({ status: 'ACTIVE', endsAt: expired }, staleActive, now)
    ).toBe('OFFLINE');
  });

  it('returns PAUSED when session is paused for an urgent errand', () => {
    expect(
      deriveStudentStatus({ status: 'PAUSED', endsAt: now }, now, now)
    ).toBe('PAUSED');
  });

  it('preserves remainingSeconds on pause and recalculates endsAt on resume', () => {
    const endsAt = new Date('2026-12-01T10:12:00Z');
    const paused = pauseFocusSession({ status: 'ACTIVE', endsAt }, now);
    expect(paused.remainingSeconds).toBe(720);

    const later = new Date('2026-12-01T10:20:00Z');
    const resumed = resumeFocusSession(
      { status: 'PAUSED', remainingSeconds: paused.remainingSeconds },
      later
    );
    expect(resumed.endsAt.toISOString()).toBe('2026-12-01T10:32:00.000Z');
  });

  it('awards +15 for FOCUS_COMPLETE, +10 for ERRAND_COMPLETE, and updates streak cleanly', () => {
    const yesterday = new Date('2026-11-30T15:00:00Z');
    const first = calculatePointsAndStreak({
      currentPoints: 10,
      currentStreak: 2,
      lastCompletedDate: yesterday,
      now,
      event: 'FOCUS_COMPLETE',
    });
    expect(first).toMatchObject({ points: 25, streak: 3 });

    const sameDay = calculatePointsAndStreak({
      currentPoints: 25,
      currentStreak: 3,
      lastCompletedDate: now,
      now,
      event: 'ERRAND_COMPLETE',
    });
    expect(sameDay).toMatchObject({ points: 35, streak: 3 });

    const gap = calculatePointsAndStreak({
      currentPoints: 35,
      currentStreak: 3,
      lastCompletedDate: new Date('2026-11-28T10:00:00Z'),
      now,
      event: 'FOCUS_COMPLETE',
    });
    expect(gap).toMatchObject({ points: 50, streak: 1 });
  });

  it('records actual elapsed minutes and enforces >=80% (min 5m) completion for reward', () => {
    // 60m session completed early with 55:00 remaining -> only 5m elapsed, no reward
    const early = evaluateSessionCompletion(
      {
        status: 'ACTIVE',
        durationMinutes: 60,
        endsAt: new Date(now.getTime() + 55 * 60_000),
        remainingSeconds: 55 * 60,
      },
      now
    );
    expect(early.actualMinutes).toBe(5);
    expect(early.eligibleForReward).toBe(false);

    // 60m session completed with 10:00 remaining -> 50m elapsed (>=80%), eligible
    const eligible = evaluateSessionCompletion(
      {
        status: 'ACTIVE',
        durationMinutes: 60,
        endsAt: new Date(now.getTime() + 10 * 60_000),
        remainingSeconds: 10 * 60,
      },
      now
    );
    expect(eligible.actualMinutes).toBe(50);
    expect(eligible.eligibleForReward).toBe(true);

    // 5m quick session completed at 00:00 -> 5m elapsed, eligible
    const fullShort = evaluateSessionCompletion(
      {
        status: 'ACTIVE',
        durationMinutes: 5,
        endsAt: now,
        remainingSeconds: 0,
      },
      now
    );
    expect(fullShort.actualMinutes).toBe(5);
    expect(fullShort.eligibleForReward).toBe(true);
  });

  it('derives REWARD_ACTIVE only when reward claim is ACTIVE and unexpired', () => {
    const endsAtFuture = new Date('2026-12-01T10:30:00Z');
    const endsAtPast = new Date('2026-12-01T09:50:00Z');

    expect(
      deriveStudentStatus(null, now, now, {
        status: 'ACTIVE',
        endsAt: endsAtFuture,
      })
    ).toBe('REWARD_ACTIVE');

    expect(
      deriveStudentStatus(null, now, now, {
        status: 'ACTIVE',
        endsAt: endsAtPast,
      })
    ).toBe('AVAILABLE');
  });

  it('detects optional reward duration from title strings without forcing non-timed rewards', () => {
    expect(detectDurationMinutesFromTitle('Main game 1 jam')).toBe(60);
    expect(detectDurationMinutesFromTitle('Scroll medsos 30 menit')).toBe(30);
    expect(detectDurationMinutesFromTitle('Main PS 1 jam 30 menit')).toBe(90);
    expect(detectDurationMinutesFromTitle('Bebas Tugas Rumah 1x')).toBeNull();
    expect(detectDurationMinutesFromTitle('Beli Es Krim')).toBeNull();

    expect(
      getRemainingRewardSeconds(
        new Date(now.getTime() + 90_000),
        now.getTime()
      )
    ).toBe(90);
  });
});
