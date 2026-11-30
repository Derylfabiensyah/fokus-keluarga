import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockRequireAuth, mockPrisma } = vi.hoisted(() => ({
  mockRequireAuth: vi.fn(),
  mockPrisma: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    family: {
      findUnique: vi.fn(),
    },
    parentErrand: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    focusSession: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    rewardClaim: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    appreciation: {
      findMany: vi.fn(),
      create: vi.fn(),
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

import { AuthError } from '@/lib/auth';
import { POST as createErrand } from '@/app/api/errands/route';
import { PATCH as patchErrand } from '@/app/api/errands/[id]/route';
import { GET as getFamilyStatus } from '@/app/api/family/status/route';

describe('errands & family status API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.parentErrand.count.mockResolvedValue(0);
    mockPrisma.user.update.mockResolvedValue({});
    mockPrisma.focusSession.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.rewardClaim.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.rewardClaim.findFirst.mockResolvedValue(null);
    mockPrisma.rewardClaim.findMany.mockResolvedValue([]);
  });

  it('returns 403 when a STUDENT attempts to create a ParentErrand', async () => {
    mockRequireAuth.mockRejectedValue(new AuthError('Akses ditolak untuk peran ini', 403));

    const req = new Request('http://localhost/api/errands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Beli galon', priority: 'NORMAL' }),
    });

    const res = await createErrand(req);
    expect(res.status).toBe(403);
  });

  it('creates an URGENT queued errand when called by a PARENT', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.parentErrand.create.mockResolvedValue({
      id: 'err-1',
      familyId: 'fam-1',
      title: 'Angkat jemuran sekarang',
      priority: 'URGENT',
      status: 'QUEUED',
    });

    const req = new Request('http://localhost/api/errands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Angkat jemuran sekarang',
        priority: 'URGENT',
      }),
    });

    const res = await createErrand(req);
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json.errand.priority).toBe('URGENT');
    expect(json.errand.status).toBe('QUEUED');
  });

  it('returns 404 when patching an errand belonging to another family (IDOR)', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.parentErrand.findFirst.mockResolvedValue(null);

    const req = new Request('http://localhost/api/errands/err-other', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'DONE' }),
    });

    const res = await patchErrand(req, {
      params: Promise.resolve({ id: 'err-other' }),
    });
    expect(res.status).toBe(404);
  });

  it('derives FOCUSING when unexpired ACTIVE session exists and OFFLINE when stale', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.family.findUnique.mockResolvedValue({
      id: 'fam-1',
      name: 'Keluarga Demo',
      joinCode: 'FOKUS1',
    });
    mockPrisma.parentErrand.findMany.mockResolvedValue([]);
    mockPrisma.focusSession.findMany.mockResolvedValue([]);
    mockPrisma.appreciation.findMany.mockResolvedValue([]);

    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'stu-1',
      name: 'Raka',
      points: 40,
      streak: 3,
      lastActiveAt: new Date(),
    });
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-1',
      status: 'ACTIVE',
      endsAt: new Date(Date.now() + 600_000),
      remainingSeconds: 600,
      durationMinutes: 25,
      task: { id: 't1', title: 'Matematika' },
    });

    const res1 = await getFamilyStatus();
    const json1 = await res1.json();
    expect(res1.status).toBe(200);
    expect(json1.derivedStatus).toBe('FOCUSING');

    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'stu-1',
      name: 'Raka',
      points: 40,
      streak: 3,
      lastActiveAt: new Date(Date.now() - 10 * 60_000),
    });
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);
    mockPrisma.rewardClaim.findFirst.mockResolvedValue({
      id: 'clm-game',
      rewardTitle: 'Main game 1 jam',
      durationMinutes: 60,
      status: 'ACTIVE',
      endsAt: new Date(Date.now() + 2_400_000),
    });

    const resReward = await getFamilyStatus();
    const jsonReward = await resReward.json();
    expect(resReward.status).toBe(200);
    expect(jsonReward.derivedStatus).toBe('REWARD_ACTIVE');
    expect(jsonReward.activeRewardClaim.id).toBe('clm-game');

    mockPrisma.rewardClaim.findFirst.mockResolvedValue(null);

    const res2 = await getFamilyStatus();
    const json2 = await res2.json();
    expect(res2.status).toBe(200);
    expect(json2.derivedStatus).toBe('OFFLINE');
  });
});
