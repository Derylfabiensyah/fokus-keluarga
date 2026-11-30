import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';

const startSessionSchema = z.object({
  durationMinutes: z.number().int().min(5).max(180),
  taskId: z.string().trim().min(1).optional(),
  focusTitle: z.string().trim().min(1).max(120).optional(),
  endActiveReward: z.boolean().optional(),
});

export async function GET() {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const sessions = await prisma.focusSession.findMany({
      where: { familyId: auth.familyId, studentId: auth.userId },
      include: { task: { select: { id: true, title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json(
      { sessions },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const body = await request.json();
    const data = startSessionSchema.parse(body);
    const now = new Date();

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: now },
    });

    await Promise.all([
      prisma.focusSession.updateMany({
        where: {
          familyId: auth.familyId,
          studentId: auth.userId,
          status: 'ACTIVE',
          endsAt: { lte: now },
        },
        data: {
          status: 'COMPLETED',
          remainingSeconds: 0,
        },
      }),
      prisma.rewardClaim.updateMany({
        where: {
          familyId: auth.familyId,
          studentId: auth.userId,
          status: 'ACTIVE',
          endsAt: { lte: now },
        },
        data: {
          status: 'COMPLETED',
        },
      }),
    ]);

    const activeReward = await prisma.rewardClaim.findFirst({
      where: {
        familyId: auth.familyId,
        studentId: auth.userId,
        status: 'ACTIVE',
        endsAt: { gt: now },
      },
    });

    if (activeReward) {
      if (data.endActiveReward) {
        await prisma.rewardClaim.update({
          where: { id: activeReward.id },
          data: { status: 'COMPLETED' },
        });
      } else {
        return NextResponse.json(
          {
            error:
              'Waktu hadiah sedang berjalan. Selesaikan waktu hadiah lebih awal untuk mulai fokus belajar?',
            code: 'ACTIVE_REWARD_CONFLICT',
          },
          { status: 409 }
        );
      }
    }

    const existingActive = await prisma.focusSession.findFirst({
      where: {
        familyId: auth.familyId,
        studentId: auth.userId,
        status: { in: ['ACTIVE', 'PAUSED'] },
      },
    });

    if (existingActive) {
      return NextResponse.json(
        { error: 'Masih ada sesi fokus yang aktif atau dijeda' },
        { status: 409 }
      );
    }

    let resolvedTaskId: string | null = data.taskId ?? null;
    let createdTask: {
      id: string;
      title: string;
      isDone: boolean;
      steps: never[];
    } | null = null;

    if (resolvedTaskId) {
      const task = await prisma.studyTask.findFirst({
        where: { id: resolvedTaskId, familyId: auth.familyId, studentId: auth.userId },
      });
      if (!task) {
        return NextResponse.json(
          { error: 'Tugas belajar tidak ditemukan' },
          { status: 404 }
        );
      }
    } else if (data.focusTitle) {
      const existingTask = await prisma.studyTask.findFirst({
        where: {
          familyId: auth.familyId,
          studentId: auth.userId,
          isDone: false,
          title: { equals: data.focusTitle, mode: 'insensitive' },
        },
      });
      if (existingTask) {
        resolvedTaskId = existingTask.id;
      } else {
        const newTask = await prisma.studyTask.create({
          data: {
            familyId: auth.familyId,
            studentId: auth.userId,
            title: data.focusTitle,
          },
        });
        resolvedTaskId = newTask.id;
        createdTask = {
          id: newTask.id,
          title: newTask.title,
          isDone: newTask.isDone,
          steps: [],
        };
      }
    }

    const remainingSeconds = data.durationMinutes * 60;
    const endsAt = new Date(now.getTime() + remainingSeconds * 1000);

    const session = await prisma.focusSession.create({
      data: {
        familyId: auth.familyId,
        studentId: auth.userId,
        taskId: resolvedTaskId,
        durationMinutes: data.durationMinutes,
        remainingSeconds,
        status: 'ACTIVE',
        startedAt: now,
        endsAt,
      },
      include: { task: { select: { id: true, title: true } } },
    });

    void broadcastFamilySync(auth.familyId);

    return NextResponse.json(
      { session, ...(createdTask ? { createdTask } : {}) },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
