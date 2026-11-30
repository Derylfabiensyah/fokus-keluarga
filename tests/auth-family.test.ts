import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    family: { findUnique: vi.fn() },
    user: { update: vi.fn(), count: vi.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
} from '@/lib/auth';
import {
  generateJoinCode,
  joinFamilyByCode,
  MAX_PARENTS_PER_FAMILY,
} from '@/lib/family';
import {
  checkRateLimit,
  recordRateLimitFailure,
  resetRateLimit,
} from '@/lib/rate-limit';

describe('auth & family pairing', () => {
  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('rahasia123');
    expect(hash).not.toBe('rahasia123');
    expect(await verifyPassword('rahasia123', hash)).toBe(true);
    expect(await verifyPassword('salah', hash)).toBe(false);
  });

  it('signs and verifies JWT session payload and rejects tampered tokens', async () => {
    const token = await createSessionToken({
      userId: 'u1',
      role: 'STUDENT',
      familyId: 'f1',
      name: 'Budi',
    });
    expect(await verifySessionToken(token)).toMatchObject({
      userId: 'u1',
      role: 'STUDENT',
      familyId: 'f1',
      name: 'Budi',
    });
    expect(await verifySessionToken(token + 'x')).toBeNull();
  });

  it('generates 6-char uppercase alphanumeric join codes without ambiguous chars', () => {
    const code = generateJoinCode();
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
  });

  it('rejects a STUDENT attempting to join an existing family via joinCode', async () => {
    await expect(joinFamilyByCode('u2', 'STUDENT', 'FOKUS1')).rejects.toThrow(
      /hanya orang tua/i
    );
  });

  it('blocks login attempts after max failures and allows again after reset', () => {
    const key = `test:login:${Date.now()}`;
    const windowMs = 60_000;
    expect(checkRateLimit(key, 3, windowMs).allowed).toBe(true);

    recordRateLimitFailure(key, windowMs);
    recordRateLimitFailure(key, windowMs);
    expect(checkRateLimit(key, 3, windowMs).allowed).toBe(true);

    recordRateLimitFailure(key, windowMs);
    const blocked = checkRateLimit(key, 3, windowMs);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    resetRateLimit(key);
    expect(checkRateLimit(key, 3, windowMs).allowed).toBe(true);
  });

  it('rejects joining a family when parent cap is reached', async () => {
    vi.mocked(prisma.family.findUnique).mockResolvedValueOnce({
      id: 'fam-1',
      name: 'Keluarga Uji',
      joinCode: 'FOKUS1',
    } as never);
    vi.mocked(prisma.user.count).mockResolvedValueOnce(MAX_PARENTS_PER_FAMILY);

    await expect(joinFamilyByCode('u3', 'PARENT', 'FOKUS1')).rejects.toMatchObject({
      status: 409,
    });
  });
});
