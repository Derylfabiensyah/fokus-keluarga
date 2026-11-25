import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { calculatePointsAndStreak } from '@/lib/domain/points';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    let body: { action?: string; status?: string } = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const { id } = await context.params;
    const now = new Date();
    const isMissAction = body.action === 'MISS' || body.status === 'MISSED';

    if (isMissAction) {
      if (auth.role !== 'PARENT') {
        throw new AuthError('Hanya orang tua yang dapat memberi penalti suruhan', 403);
      }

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
          { error: 'Suruhan ini sudah diproses sebelumnya' },
          { status: 400 }
        );
      }

      const student = await prisma.user.findFirst({
        where: { familyId: auth.familyId, role: 'STUDENT' },
        select: { id: true, points: true },
      });
      if (!student) {
        return NextResponse.json(
          { error: 'Akun pelajar tidak ditemukan' },
          { status: 404 }
        );
      }

      const nextPoints = Math.max(0, student.points - errand.penaltyPoints);

      const result = await prisma.$transaction(async (tx) => {
        const updatedErrand = await tx.parentErrand.update({
          where: { id: errand.id },
          data: { status: 'MISSED', completedAt: now },
        });
        const updatedStudent = await tx.user.update({
          where: { id: student.id },
          data: { points: nextPoints },
        });
        return {
          errand: updatedErrand,
          points: updatedStudent.points,
        };
      });

      return NextResponse.json(result);
    }

    if (auth.role !== 'STUDENT') {
      throw new AuthError('Akses ditolak untuk peran ini', 403);
    }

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
        { error: 'Suruhan sudah diproses sebelumnya' },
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
