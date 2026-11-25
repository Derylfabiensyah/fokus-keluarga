import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

const toggleStepSchema = z.object({
  isDone: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; stepId: string }> }
) {
  try {
    const auth = await requireAuth('STUDENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id, stepId } = await context.params;
    const body = await request.json();
    const { isDone } = toggleStepSchema.parse(body);

    const step = await prisma.microStep.findFirst({
      where: {
        id: stepId,
        taskId: id,
        task: { familyId: auth.familyId, studentId: auth.userId },
      },
    });

    if (!step) {
      return NextResponse.json(
        { error: 'Langkah kecil tidak ditemukan' },
        { status: 404 }
      );
    }

    const updated = await prisma.microStep.update({
      where: { id: step.id },
      data: { isDone },
    });

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: new Date() },
    });

    return NextResponse.json({ step: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}
