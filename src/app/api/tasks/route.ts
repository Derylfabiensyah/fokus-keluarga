import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

const MAX_TASKS_PER_STUDENT = 50;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Judul tugas wajib diisi').max(120),
  steps: z
    .array(z.string().trim().min(1).max(120))
    .max(15)
    .optional()
    .default([]),
});

export async function GET() {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const tasks = await prisma.studyTask.findMany({
      where: { familyId: auth.familyId, studentId: auth.userId },
      include: {
        steps: { orderBy: { order: 'asc' } },
      },
      orderBy: [{ isDone: 'asc' }, { createdAt: 'desc' }],
      take: MAX_TASKS_PER_STUDENT,
    });

    return NextResponse.json({ tasks }, { headers: NO_STORE_HEADERS });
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
    const data = createTaskSchema.parse(body);

    const taskCount = await prisma.studyTask.count({
      where: { familyId: auth.familyId, studentId: auth.userId },
    });
    if (taskCount >= MAX_TASKS_PER_STUDENT) {
      return NextResponse.json(
        {
          error:
            'Maksimal 50 tugas. Hapus tugas yang sudah selesai terlebih dahulu.',
        },
        { status: 409 }
      );
    }

    const task = await prisma.studyTask.create({
      data: {
        familyId: auth.familyId,
        studentId: auth.userId,
        title: data.title,
        steps: {
          create: data.steps.map((stepTitle, idx) => ({
            title: stepTitle,
            order: idx + 1,
          })),
        },
      },
      include: {
        steps: { orderBy: { order: 'asc' } },
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
