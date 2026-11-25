import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, handleRouteError } from '@/lib/auth';
import { deriveStudentStatus } from '@/lib/domain/focus';

export async function GET() {
  try {
    const auth = await requireAuth();
    const now = new Date();

    if (!auth.familyId) {
      await prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      });
      return NextResponse.json({
        viewerRole: auth.role,
        needsFamilyJoin: true,
        familyId: null,
        studentName: null,
        joinCode: null,
        derivedStatus: 'OFFLINE',
        activeSession: null,
        queuedErrands: [],
        urgentErrands: [],
        doneErrands: [],
        missedErrands: [],
        points: 0,
        streak: 0,
        todayFocusMinutes: 0,
        recentAppreciations: [],
      });
    }

    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const [
      ,
      family,
      ,
      student,
      activeSession,
      allErrands,
      todaySessions,
      recentAppreciations,
    ] = await Promise.all([
      prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      }),
      prisma.family.findUnique({
        where: { id: auth.familyId },
        select: { id: true, name: true, joinCode: true },
      }),
      prisma.focusSession.updateMany({
        where: {
          familyId: auth.familyId,
          status: 'ACTIVE',
          endsAt: { lte: now },
        },
        data: {
          status: 'COMPLETED',
          remainingSeconds: 0,
        },
      }),
      prisma.user.findFirst({
        where: { familyId: auth.familyId, role: 'STUDENT' },
        select: {
          id: true,
          name: true,
          points: true,
          streak: true,
          lastActiveAt: true,
        },
      }),
      prisma.focusSession.findFirst({
        where: {
          familyId: auth.familyId,
          status: { in: ['ACTIVE', 'PAUSED'] },
        },
        include: { task: { select: { id: true, title: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.parentErrand.findMany({
        where: { familyId: auth.familyId },
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: [{ status: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
        take: 25,
      }),
      prisma.focusSession.findMany({
        where: {
          familyId: auth.familyId,
          status: 'COMPLETED',
          startedAt: { gte: startOfDay },
        },
        select: { durationMinutes: true },
      }),
      prisma.appreciation.findMany({
        where: { familyId: auth.familyId },
        include: { parent: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    if (!family) {
      return NextResponse.json({ error: 'Ruang keluarga tidak ditemukan' }, { status: 404 });
    }

    const derivedStatus = deriveStudentStatus(
      activeSession
        ? { status: activeSession.status, endsAt: activeSession.endsAt }
        : null,
      student?.lastActiveAt ?? null,
      now
    );

    const queuedErrands = allErrands.filter((e) => e.status === 'QUEUED');
    const urgentErrands = queuedErrands.filter((e) => e.priority === 'URGENT');
    const doneErrands = allErrands.filter((e) => e.status === 'DONE').slice(0, 6);
    const missedErrands = allErrands.filter((e) => e.status === 'MISSED').slice(0, 6);
    const todayFocusMinutes = todaySessions.reduce(
      (sum, item) => sum + item.durationMinutes,
      0
    );

    return NextResponse.json({
      viewerRole: auth.role,
      needsFamilyJoin: false,
      familyId: family.id,
      familyName: family.name,
      joinCode: family.joinCode,
      studentName: student?.name ?? 'Pelajar',
      derivedStatus,
      activeSession,
      queuedErrands,
      urgentErrands,
      doneErrands,
      missedErrands,
      points: student?.points ?? 0,
      streak: student?.streak ?? 0,
      todayFocusMinutes,
      recentAppreciations,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
