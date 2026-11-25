import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  isDone: z.boolean().optional(),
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
    const data = updateTaskSchema.parse(body);

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: new Date() },
    });

    const existing = await prisma.studyTask.findFirst({
      where: { id, familyId: auth.familyId, studentId: auth.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Tugas tidak ditemukan' }, { status: 404 });
    }

    const task = await prisma.studyTask.update({
      where: { id: existing.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.isDone !== undefined ? { isDone: data.isDone } : {}),
      },
      include: { steps: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json({ task });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const existing = await prisma.studyTask.findFirst({
      where: { id, familyId: auth.familyId, studentId: auth.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Tugas tidak ditemukan' }, { status: 404 });
    }

    await prisma.studyTask.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
