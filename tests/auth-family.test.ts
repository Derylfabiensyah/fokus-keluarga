import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    family: { findUnique: vi.fn() },
    user: { update: vi.fn() },
  },
}));

import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
} from '@/lib/auth';
import { generateJoinCode, joinFamilyByCode } from '@/lib/family';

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
});
