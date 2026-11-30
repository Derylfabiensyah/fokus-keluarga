import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import {
  pauseFocusSession,
  resumeFocusSession,
  evaluateSessionCompletion,
} from '@/lib/domain/focus';
import { calculatePointsAndStreak } from '@/lib/domain/points';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';

const patchSessionSchema = z.object({
  action: z.enum(['PAUSE', 'RESUME', 'COMPLETE', 'CANCEL']),
  cancelReason: z.string().trim().max(120).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const body = await request.json();
    const data = patchSessionSchema.parse(body);
    const now = new Date();

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: now },
    });

    const existing = await prisma.focusSession.findFirst({
      where: {
        id,
        familyId: auth.familyId,
        studentId: auth.userId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Sesi fokus tidak ditemukan' },
        { status: 404 }
      );
    }

    if (data.action === 'PAUSE') {
      if (existing.status !== 'ACTIVE') {
        return NextResponse.json(
          { error: 'Hanya sesi aktif yang dapat dijeda' },
          { status: 400 }
        );
      }
      const paused = pauseFocusSession(
        { status: 'ACTIVE', endsAt: existing.endsAt },
        now
      );
      const session = await prisma.focusSession.update({
        where: { id: existing.id },
        data: paused,
      });
      void broadcastFamilySync(auth.familyId);
      return NextResponse.json({ session });
    }

    if (data.action === 'RESUME') {
      if (existing.status !== 'PAUSED') {
        return NextResponse.json(
          { error: 'Hanya sesi yang dijeda yang dapat dilanjutkan' },
          { status: 400 }
        );
      }
      const resumed = resumeFocusSession(
        { status: 'PAUSED', remainingSeconds: existing.remainingSeconds },
        now
      );
      const session = await prisma.focusSession.update({
        where: { id: existing.id },
        data: resumed,
      });
      void broadcastFamilySync(auth.familyId);
      return NextResponse.json({ session });
    }

    if (data.action === 'COMPLETE') {
      if (existing.status === 'COMPLETED' && existing.endsAt.getTime() <= now.getTime()) {
        const student = await prisma.user.findUnique({
          where: { id: auth.userId },
          select: { points: true, streak: true },
        });
        return NextResponse.json({
          session: existing,
          points: student?.points ?? 0,
          streak: student?.streak ?? 0,
          actualMinutes: existing.durationMinutes,
          rewardAwarded: false,
          alreadyCompleted: true,
        });
      }
      if (existing.status !== 'ACTIVE' && existing.status !== 'PAUSED') {
        return NextResponse.json(
          { error: 'Sesi sudah berakhir sebelumnya' },
          { status: 400 }
        );
      }

      const completion = evaluateSessionCompletion(
        {
          status: existing.status,
          durationMinutes: existing.durationMinutes,
          endsAt: existing.endsAt,
          remainingSeconds: existing.remainingSeconds,
        },
        now
      );

      const student = await prisma.user.findUnique({
        where: { id: auth.userId },
        select: { points: true, streak: true, lastCompletedDate: true },
      });

      if (!completion.eligibleForReward) {
        const session = await prisma.focusSession.update({
          where: { id: existing.id },
          data: {
            status: 'COMPLETED',
            remainingSeconds: 0,
            durationMinutes: completion.actualMinutes,
          },
        });
        void broadcastFamilySync(auth.familyId);
        return NextResponse.json({
          session,
          points: student?.points ?? 0,
          streak: student?.streak ?? 0,
          actualMinutes: completion.actualMinutes,
          rewardAwarded: false,
        });
      }

      const reward = calculatePointsAndStreak({
        currentPoints: student?.points ?? 0,
        currentStreak: student?.streak ?? 0,
        lastCompletedDate: student?.lastCompletedDate ?? null,
        now,
        event: 'FOCUS_COMPLETE',
      });

      const result = await prisma.$transaction(async (tx) => {
        const claimed = await tx.focusSession.updateMany({
          where: {
            id: existing.id,
            familyId: auth.familyId!,
            studentId: auth.userId,
            status: { in: ['ACTIVE', 'PAUSED'] },
          },
          data: {
            status: 'COMPLETED',
            remainingSeconds: 0,
            durationMinutes: completion.actualMinutes,
          },
        });
        if (claimed.count === 0) {
          return {
            session: existing,
            points: student?.points ?? 0,
            streak: student?.streak ?? 0,
            actualMinutes: existing.durationMinutes,
            rewardAwarded: false,
            alreadyCompleted: true,
          };
        }
        const user = await tx.user.update({
          where: { id: auth.userId },
          data: reward,
        });
        return {
          session: {
            ...existing,
            status: 'COMPLETED' as const,
            remainingSeconds: 0,
            durationMinutes: completion.actualMinutes,
          },
          points: user.points,
          streak: user.streak,
          actualMinutes: completion.actualMinutes,
          rewardAwarded: true,
        };
      });

      void broadcastFamilySync(auth.familyId);
      return NextResponse.json(result);
    }

    if (existing.status !== 'ACTIVE' && existing.status !== 'PAUSED') {
      return NextResponse.json(
        { error: 'Sesi sudah berakhir sebelumnya' },
        { status: 400 }
      );
    }

    const session = await prisma.focusSession.update({
      where: { id: existing.id },
      data: {
        status: 'CANCELLED',
        remainingSeconds: 0,
        cancelReason: data.cancelReason ?? 'Dihentikan lebih awal',
      },
    });
    void broadcastFamilySync(auth.familyId);
    return NextResponse.json({ session });
  } catch (error) {
    return handleRouteError(error);
  }
}
