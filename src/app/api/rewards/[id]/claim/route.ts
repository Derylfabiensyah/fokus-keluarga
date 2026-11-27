import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const reward = await prisma.familyReward.findFirst({
      where: { id, familyId: auth.familyId, isActive: true },
    });

    if (!reward) {
      return NextResponse.json(
        { error: 'Hadiah tidak ditemukan' },
        { status: 404 }
      );
    }

    const student = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { points: true },
    });

    if (!student || student.points < reward.costPoints) {
      return NextResponse.json(
        { error: 'Poin konsistensi belum cukup untuk menukar hadiah ini' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: auth.userId },
        data: {
          points: { decrement: reward.costPoints },
          lastActiveAt: new Date(),
        },
        select: { points: true },
      });

      const claim = await tx.rewardClaim.create({
        data: {
          familyId: auth.familyId!,
          rewardId: reward.id,
          studentId: auth.userId,
          rewardTitle: reward.title,
          pointsSpent: reward.costPoints,
          durationMinutes: reward.durationMinutes ?? null,
          status: 'PENDING',
        },
      });

      return { claim, points: updatedUser.points };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
