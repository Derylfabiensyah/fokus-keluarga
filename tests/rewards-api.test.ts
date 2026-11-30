import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockRequireAuth, mockPrisma } = vi.hoisted(() => ({
  mockRequireAuth: vi.fn(),
  mockPrisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    familyReward: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    rewardClaim: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    focusSession: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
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
import { POST as createReward } from '@/app/api/rewards/route';
import { POST as claimReward } from '@/app/api/rewards/[id]/claim/route';
import { PATCH as approveClaim } from '@/app/api/rewards/claims/[claimId]/route';

describe('family rewards & point redemption API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.familyReward.count.mockResolvedValue(0);
    mockPrisma.user.update.mockResolvedValue({});
    mockPrisma.rewardClaim.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.focusSession.updateMany.mockResolvedValue({ count: 0 });
  });

  it('returns 403 when a STUDENT attempts to create a FamilyReward', async () => {
    mockRequireAuth.mockRejectedValue(
      new AuthError('Akses ditolak untuk peran ini', 403)
    );

    const req = new Request('http://localhost/api/rewards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Main game 1 jam', costPoints: 30 }),
    });

    const res = await createReward(req);
    expect(res.status).toBe(403);
  });

  it('returns 400 when student points are insufficient to claim a reward', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.familyReward.findFirst.mockResolvedValue({
      id: 'rew-1',
      familyId: 'fam-1',
      title: 'Bebas Tugas Rumah 1x',
      costPoints: 50,
      isActive: true,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 20,
    });

    const res = await claimReward(
      new Request('http://localhost/api/rewards/rew-1/claim', { method: 'POST' }),
      { params: Promise.resolve({ id: 'rew-1' }) }
    );
    expect(res.status).toBe(400);
  });

  it('deducts points and creates a PENDING RewardClaim when points are sufficient', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.familyReward.findFirst.mockResolvedValue({
      id: 'rew-1',
      familyId: 'fam-1',
      title: 'Waktu Main Game 1 Jam',
      costPoints: 30,
      isActive: true,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 45,
    });

    mockPrisma.$transaction.mockImplementation(async (cb) => {
      return cb({
        user: {
          updateMany: vi.fn().mockResolvedValue({ count: 1 }),
          findUnique: vi.fn().mockResolvedValue({ points: 15 }),
        },
        rewardClaim: {
          create: vi.fn().mockResolvedValue({
            id: 'clm-1',
            rewardTitle: 'Waktu Main Game 1 Jam',
            pointsSpent: 30,
            status: 'PENDING',
          }),
        },
      });
    });

    const res = await claimReward(
      new Request('http://localhost/api/rewards/rew-1/claim', { method: 'POST' }),
      { params: Promise.resolve({ id: 'rew-1' }) }
    );
    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json.points).toBe(15);
    expect(json.claim.status).toBe('PENDING');
  });

  it('prevents double-spend negative points when concurrent claim loses atomic updateMany race', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.familyReward.findFirst.mockResolvedValue({
      id: 'rew-1',
      familyId: 'fam-1',
      title: 'Waktu Main Game 1 Jam',
      costPoints: 30,
      isActive: true,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 30,
    });

    const txClaimCreate = vi.fn();
    mockPrisma.$transaction.mockImplementation(async (cb) =>
      cb({
        user: {
          updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        },
        rewardClaim: {
          create: txClaimCreate,
        },
      })
    );

    const res = await claimReward(
      new Request('http://localhost/api/rewards/rew-1/claim', { method: 'POST' }),
      { params: Promise.resolve({ id: 'rew-1' }) }
    );
    expect(res.status).toBe(400);
    expect(txClaimCreate).not.toHaveBeenCalled();
  });

  it('returns 404 when approving a claim from another family (IDOR)', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.rewardClaim.findFirst.mockResolvedValue(null);

    const res = await approveClaim(
      new Request('http://localhost/api/rewards/claims/clm-other', {
        method: 'PATCH',
      }),
      { params: Promise.resolve({ claimId: 'clm-other' }) }
    );
    expect(res.status).toBe(404);
  });

  it('allows PARENT to create a reward with optional durationMinutes and snapshots it on claim', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'par-1',
      role: 'PARENT',
      familyId: 'fam-1',
      name: 'Ibu Sari',
    });
    mockPrisma.familyReward.create.mockResolvedValue({
      id: 'rew-game',
      title: 'Main game 1 jam',
      costPoints: 30,
      durationMinutes: 60,
    });

    const createRes = await createReward(
      new Request('http://localhost/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Main game 1 jam',
          costPoints: 30,
          durationMinutes: 60,
        }),
      })
    );
    expect(createRes.status).toBe(201);
    expect(mockPrisma.familyReward.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ durationMinutes: 60 }),
    });

    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.familyReward.findFirst.mockResolvedValue({
      id: 'rew-game',
      familyId: 'fam-1',
      title: 'Main game 1 jam',
      costPoints: 30,
      durationMinutes: 60,
      isActive: true,
    });
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'stu-1', points: 45 });

    const claimCreateMock = vi.fn().mockResolvedValue({
      id: 'clm-game',
      rewardTitle: 'Main game 1 jam',
      pointsSpent: 30,
      durationMinutes: 60,
      status: 'PENDING',
    });
    mockPrisma.$transaction.mockImplementation(async (cb) =>
      cb({
        user: {
          updateMany: vi.fn().mockResolvedValue({ count: 1 }),
          findUnique: vi.fn().mockResolvedValue({ points: 15 }),
        },
        rewardClaim: { create: claimCreateMock },
      })
    );

    const claimRes = await claimReward(
      new Request('http://localhost/api/rewards/rew-game/claim', { method: 'POST' }),
      { params: Promise.resolve({ id: 'rew-game' }) }
    );
    expect(claimRes.status).toBe(201);
    expect(claimCreateMock).toHaveBeenCalledWith({
      data: expect.objectContaining({ durationMinutes: 60 }),
    });
  });

  it('supports START (with 409 conflict guard) and COMPLETE (0 focus points) on timed RewardClaim', async () => {
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });

    // Edge case #4: another reward already ACTIVE -> 409
    mockPrisma.rewardClaim.findFirst
      .mockResolvedValueOnce({
        id: 'clm-2',
        familyId: 'fam-1',
        studentId: 'stu-1',
        rewardTitle: 'Scroll Medsos 30 Menit',
        durationMinutes: 30,
        status: 'APPROVED',
      })
      .mockResolvedValueOnce({
        id: 'clm-1',
        status: 'ACTIVE',
      });
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);

    const conflictRes = await approveClaim(
      new Request('http://localhost/api/rewards/claims/clm-2', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'START' }),
      }),
      { params: Promise.resolve({ claimId: 'clm-2' }) }
    );
    expect(conflictRes.status).toBe(409);

    // Valid START -> ACTIVE with startedAt & endsAt
    mockPrisma.rewardClaim.findFirst
      .mockResolvedValueOnce({
        id: 'clm-2',
        familyId: 'fam-1',
        studentId: 'stu-1',
        rewardTitle: 'Scroll Medsos 30 Menit',
        durationMinutes: 30,
        status: 'APPROVED',
      })
      .mockResolvedValueOnce(null);
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);
    mockPrisma.rewardClaim.updateMany
      .mockResolvedValueOnce({ count: 0 })
      .mockResolvedValueOnce({ count: 1 });

    const startRes = await approveClaim(
      new Request('http://localhost/api/rewards/claims/clm-2', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'START' }),
      }),
      { params: Promise.resolve({ claimId: 'clm-2' }) }
    );
    expect(startRes.status).toBe(200);
    expect(mockPrisma.rewardClaim.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'clm-2',
        familyId: 'fam-1',
        studentId: 'stu-1',
        status: 'APPROVED',
      },
      data: expect.objectContaining({
        status: 'ACTIVE',
        startedAt: expect.any(Date),
        endsAt: expect.any(Date),
      }),
    });

    // COMPLETE -> COMPLETED without modifying student points
    mockPrisma.rewardClaim.findFirst.mockResolvedValueOnce({
      id: 'clm-2',
      familyId: 'fam-1',
      studentId: 'stu-1',
      rewardTitle: 'Scroll Medsos 30 Menit',
      durationMinutes: 30,
      status: 'ACTIVE',
    });
    mockPrisma.rewardClaim.updateMany.mockResolvedValueOnce({ count: 1 });

    const completeRes = await approveClaim(
      new Request('http://localhost/api/rewards/claims/clm-2', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'COMPLETE' }),
      }),
      { params: Promise.resolve({ claimId: 'clm-2' }) }
    );
    expect(completeRes.status).toBe(200);
    expect(mockPrisma.user.update).not.toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ points: expect.anything() }) })
    );
  });
});
