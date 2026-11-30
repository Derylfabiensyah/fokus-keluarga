import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';

const patchClaimSchema = z.object({
  action: z.enum(['APPROVE', 'START', 'COMPLETE']).default('APPROVE'),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ claimId: string }> }
) {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }
    const familyId = auth.familyId;

    const rawText = await request.text();
    let parsedBody: unknown = {};
    if (rawText.trim()) {
      parsedBody = JSON.parse(rawText);
    }
    const { action } = patchClaimSchema.parse(parsedBody);

    const { claimId } = await context.params;
    const existing = await prisma.rewardClaim.findFirst({
      where: { id: claimId, familyId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Permintaan penukaran hadiah tidak ditemukan' },
        { status: 404 }
      );
    }

    const now = new Date();

    if (action === 'APPROVE') {
      if (auth.role !== 'PARENT') {
        throw new AuthError('Akses ditolak untuk peran ini', 403);
      }
      if (existing.status !== 'PENDING') {
        return NextResponse.json(
          { error: 'Hadiah sudah diproses sebelumnya' },
          { status: 400 }
        );
      }

      const updated = await prisma.rewardClaim.updateMany({
        where: { id: existing.id, familyId, status: 'PENDING' },
        data: { status: 'APPROVED', approvedAt: now },
      });
      if (updated.count === 0) {
        return NextResponse.json(
          { error: 'Hadiah sudah diproses sebelumnya' },
          { status: 409 }
        );
      }

      void broadcastFamilySync(familyId);
      return NextResponse.json({
        claim: { ...existing, status: 'APPROVED', approvedAt: now },
      });
    }

    if (auth.role !== 'STUDENT' || existing.studentId !== auth.userId) {
      throw new AuthError(
        'Hanya pelajar pemilik klaim yang dapat menjalankan aksi ini',
        403
      );
    }

    if (action === 'START') {
      if (existing.status !== 'APPROVED') {
        return NextResponse.json(
          { error: 'Voucher hadiah harus berstatus disetujui sebelum dimulai' },
          { status: 400 }
        );
      }
      if (!existing.durationMinutes || existing.durationMinutes <= 0) {
        return NextResponse.json(
          { error: 'Hadiah ini tidak memiliki batas durasi waktu' },
          { status: 400 }
        );
      }

      await Promise.all([
        prisma.rewardClaim.updateMany({
          where: {
            familyId,
            status: 'ACTIVE',
            endsAt: { lte: now },
          },
          data: { status: 'COMPLETED' },
        }),
        prisma.focusSession.updateMany({
          where: {
            familyId,
            studentId: auth.userId,
            status: 'ACTIVE',
            endsAt: { lte: now },
          },
          data: { status: 'COMPLETED', remainingSeconds: 0 },
        }),
      ]);

      const [otherActiveReward, activeFocusSession] = await Promise.all([
        prisma.rewardClaim.findFirst({
          where: {
            familyId,
            studentId: auth.userId,
            status: 'ACTIVE',
            endsAt: { gt: now },
            id: { not: existing.id },
          },
        }),
        prisma.focusSession.findFirst({
          where: {
            familyId,
            studentId: auth.userId,
            status: { in: ['ACTIVE', 'PAUSED'] },
          },
        }),
      ]);

      if (otherActiveReward) {
        return NextResponse.json(
          {
            error:
              'Masih ada waktu hadiah lain yang sedang berjalan. Selesaikan terlebih dahulu.',
          },
          { status: 409 }
        );
      }

      if (activeFocusSession) {
        return NextResponse.json(
          {
            error:
              'Selesaikan sesi fokus terlebih dahulu sebelum memulai waktu hadiah.',
          },
          { status: 409 }
        );
      }

      const endsAt = new Date(now.getTime() + existing.durationMinutes * 60_000);
      const updated = await prisma.rewardClaim.updateMany({
        where: {
          id: existing.id,
          familyId,
          studentId: auth.userId,
          status: 'APPROVED',
        },
        data: {
          status: 'ACTIVE',
          startedAt: now,
          endsAt,
        },
      });
      if (updated.count === 0) {
        return NextResponse.json(
          { error: 'Status hadiah sudah berubah, silakan muat ulang.' },
          { status: 409 }
        );
      }

      await prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      });

      void broadcastFamilySync(familyId);
      return NextResponse.json({
        claim: { ...existing, status: 'ACTIVE', startedAt: now, endsAt },
      });
    }

    // action === 'COMPLETE'
    const canComplete =
      existing.status === 'ACTIVE' ||
      (existing.status === 'APPROVED' && !existing.durationMinutes);

    if (!canComplete) {
      return NextResponse.json(
        { error: 'Status hadiah tidak dapat diselesaikan' },
        { status: 400 }
      );
    }

    const updated = await prisma.rewardClaim.updateMany({
      where: {
        id: existing.id,
        familyId,
        studentId: auth.userId,
        status: existing.status,
      },
      data: { status: 'COMPLETED' },
    });
    if (updated.count === 0) {
      return NextResponse.json(
        { error: 'Status hadiah sudah berubah sebelumnya.' },
        { status: 409 }
      );
    }

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: now },
    });

    void broadcastFamilySync(familyId);
    return NextResponse.json({
      claim: { ...existing, status: 'COMPLETED' },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
