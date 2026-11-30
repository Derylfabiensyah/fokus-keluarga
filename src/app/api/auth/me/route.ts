import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, handleRouteError } from '@/lib/auth';

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.update({
      where: { id: session.userId },
      data: { lastActiveAt: new Date() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        familyId: true,
        points: true,
        streak: true,
        family: { select: { id: true, name: true, joinCode: true } },
      },
    });

    return NextResponse.json(
      { user },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
