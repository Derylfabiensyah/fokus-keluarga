import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie, handleRouteError } from '@/lib/auth';
import { createUniqueJoinCode } from '@/lib/family';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(60),
  email: z.string().trim().email('Format email tidak valid').toLowerCase(),
  password: z.string().min(6, 'Password minimal 6 karakter').max(100),
  role: z.enum(['STUDENT', 'PARENT']),
  familyName: z.string().trim().max(80).optional(),
  joinCode: z.string().trim().max(12).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);

    if (data.role === 'STUDENT') {
      const joinCode = await createUniqueJoinCode();
      const familyName = data.familyName?.trim() || `Keluarga ${data.name}`;

      const result = await prisma.$transaction(async (tx) => {
        const family = await tx.family.create({
          data: { name: familyName, joinCode },
        });
        const user = await tx.user.create({
          data: {
            name: data.name,
            email: data.email,
            passwordHash,
            role: 'STUDENT',
            familyId: family.id,
            lastActiveAt: new Date(),
          },
        });
        return { user, family };
      });

      await setSessionCookie({
        userId: result.user.id,
        role: 'STUDENT',
        familyId: result.family.id,
        name: result.user.name,
      });

      return NextResponse.json(
        {
          user: {
            id: result.user.id,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
            familyId: result.family.id,
          },
          joinCode: result.family.joinCode,
        },
        { status: 201 }
      );
    }

    let familyId: string | null = null;
    let resolvedJoinCode: string | null = null;

    if (data.joinCode && data.joinCode.trim().length > 0) {
      const normalized = data.joinCode.trim().toUpperCase();
      const family = await prisma.family.findUnique({
        where: { joinCode: normalized },
      });
      if (!family) {
        return NextResponse.json(
          { error: 'Kode keluarga tidak ditemukan' },
          { status: 404 }
        );
      }
      familyId = family.id;
      resolvedJoinCode = family.joinCode;
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: 'PARENT',
        familyId,
        lastActiveAt: new Date(),
      },
    });

    await setSessionCookie({
      userId: user.id,
      role: 'PARENT',
      familyId,
      name: user.name,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          familyId,
        },
        joinCode: resolvedJoinCode,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
