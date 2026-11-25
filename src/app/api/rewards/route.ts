import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

const createRewardSchema = z.object({
  title: z.string().trim().min(1, 'Nama hadiah wajib diisi').max(120),
  costPoints: z.number().int().min(5, 'Minimal 5 poin').max(1000, 'Maksimal 1000 poin'),
});

export async function GET() {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const [rewards, claims] = await Promise.all([
      prisma.familyReward.findMany({
        where: { familyId: auth.familyId, isActive: true },
        orderBy: [{ costPoints: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.rewardClaim.findMany({
        where: { familyId: auth.familyId },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        take: 15,
      }),
    ]);

    return NextResponse.json({ rewards, claims });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth('PARENT');
    if (!auth.familyId) {
      throw new AuthError('Silakan gabung ke Ruang Keluarga terlebih dahulu', 400);
    }

    const body = await request.json();
    const data = createRewardSchema.parse(body);

    const reward = await prisma.familyReward.create({
      data: {
        familyId: auth.familyId,
        createdById: auth.userId,
        title: data.title,
        costPoints: data.costPoints,
      },
    });

    return NextResponse.json({ reward }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
