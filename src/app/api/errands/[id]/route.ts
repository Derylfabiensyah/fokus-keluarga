import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { calculatePointsAndStreak } from '@/lib/domain/points';

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const now = new Date();

    const errand = await prisma.parentErrand.findFirst({
      where: { id, familyId: auth.familyId },
    });
    if (!errand) {
      return NextResponse.json(
        { error: 'Suruhan tidak ditemukan' },
        { status: 404 }
      );
    }
    if (errand.status === 'DONE') {
      return NextResponse.json(
        { error: 'Suruhan sudah ditandai selesai' },
        { status: 400 }
      );
    }

    const student = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { points: true, streak: true, lastCompletedDate: true },
    });

    const reward = calculatePointsAndStreak({
      currentPoints: student?.points ?? 0,
      currentStreak: student?.streak ?? 0,
      lastCompletedDate: student?.lastCompletedDate ?? null,
      now,
      event: 'ERRAND_COMPLETE',
    });

    const result = await prisma.$transaction(async (tx) => {
      const updatedErrand = await tx.parentErrand.update({
        where: { id: errand.id },
        data: { status: 'DONE', completedAt: now },
      });
      const updatedUser = await tx.user.update({
        where: { id: auth.userId },
        data: { ...reward, lastActiveAt: now },
      });
      return {
        errand: updatedErrand,
        points: updatedUser.points,
        streak: updatedUser.streak,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('PARENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const errand = await prisma.parentErrand.findFirst({
      where: { id, familyId: auth.familyId },
    });
    if (!errand) {
      return NextResponse.json(
        { error: 'Suruhan tidak ditemukan' },
        { status: 404 }
      );
    }
    if (errand.status !== 'QUEUED') {
      return NextResponse.json(
        { error: 'Suruhan yang sudah selesai tidak dapat dihapus' },
        { status: 400 }
      );
    }

    await prisma.parentErrand.delete({ where: { id: errand.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
