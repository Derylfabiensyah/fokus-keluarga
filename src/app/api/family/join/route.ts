import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth, setSessionCookie, handleRouteError } from '@/lib/auth';
import { joinFamilyByCode } from '@/lib/family';

const joinSchema = z.object({
  joinCode: z.string().trim().min(4, 'Kode keluarga wajib diisi').max(12),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth('PARENT');
    const body = await request.json();
    const { joinCode } = joinSchema.parse(body);

    const result = await joinFamilyByCode(session.userId, session.role, joinCode);

    await setSessionCookie({
      userId: session.userId,
      role: session.role,
      familyId: result.familyId,
      name: session.name,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
