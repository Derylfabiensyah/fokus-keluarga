import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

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

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: new Date() },
    });

    const tasks = await prisma.studyTask.findMany({
      where: { familyId: auth.familyId, studentId: auth.userId },
      include: {
        steps: { orderBy: { order: 'asc' } },
      },
      orderBy: [{ isDone: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ tasks });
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

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: new Date() },
    });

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
