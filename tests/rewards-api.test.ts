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
      create: vi.fn(),
      update: vi.fn(),
    },
    rewardClaim: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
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

import { AuthError } from '@/lib/auth';
import { POST as createReward } from '@/app/api/rewards/route';
import { POST as claimReward } from '@/app/api/rewards/[id]/claim/route';
import { PATCH as approveClaim } from '@/app/api/rewards/claims/[claimId]/route';

describe('family rewards & point redemption API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.user.update.mockResolvedValue({});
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
          update: vi.fn().mockResolvedValue({ id: 'stu-1', points: 15 }),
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
});
