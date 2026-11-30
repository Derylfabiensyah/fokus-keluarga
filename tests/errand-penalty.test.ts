import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockRequireAuth, mockPrisma } = vi.hoisted(() => ({
  mockRequireAuth: vi.fn(),
  mockPrisma: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    parentErrand: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock('@/lib/auth', async () => {
  const actual = await vi.importActual<typeof import('@/lib/auth')>('@/lib/auth');
  return {
    ...actual,
    requireAuth: mockRequireAuth,
  };
});

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import { PATCH as patchErrand } from '@/app/api/errands/[id]/route';

describe('parent errand penalty (MISSED)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deducts penaltyPoints from student and clamps at 0 when PARENT marks errand MISSED', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.parentErrand.findFirst.mockResolvedValue({
      id: 'err-1',
      familyId: 'fam-1',
      status: 'QUEUED',
      penaltyPoints: 15,
    });
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'stu-1',
      points: 10,
    });

    mockPrisma.$transaction.mockImplementation(async (cb) => {
      return cb({
        parentErrand: {
          updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        },
        user: {
          update: vi.fn().mockResolvedValue({ id: 'stu-1', points: 0 }),
        },
      });
    });

    const req = new Request('http://localhost/api/errands/err-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'MISS' }),
    });

    const res = await patchErrand(req, {
      params: Promise.resolve({ id: 'err-1' }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.errand.status).toBe('MISSED');
    expect(json.points).toBe(0);
  });

  it('returns 409 without deducting points when concurrent MISS loses atomic updateMany race', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.parentErrand.findFirst.mockResolvedValue({
      id: 'err-race',
      familyId: 'fam-1',
      status: 'QUEUED',
      penaltyPoints: 15,
    });
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'stu-1',
      points: 20,
    });

    const txUserUpdate = vi.fn();
    mockPrisma.$transaction.mockImplementation(async (cb) => {
      return cb({
        parentErrand: {
          updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        },
        user: {
          update: txUserUpdate,
        },
      });
    });

    const req = new Request('http://localhost/api/errands/err-race', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'MISS' }),
    });

    const res = await patchErrand(req, {
      params: Promise.resolve({ id: 'err-race' }),
    });
    expect(res.status).toBe(409);
    expect(txUserUpdate).not.toHaveBeenCalled();
  });

  it('rejects STUDENT trying to trigger action MISS with 403', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });

    const req = new Request('http://localhost/api/errands/err-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'MISS' }),
    });

    const res = await patchErrand(req, {
      params: Promise.resolve({ id: 'err-1' }),
    });
    expect(res.status).toBe(403);
  });
});
