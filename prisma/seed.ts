import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('demo1234', 10);

  const family = await prisma.family.upsert({
    where: { joinCode: 'FOKUS1' },
    update: { name: 'Keluarga Demo' },
    create: {
      name: 'Keluarga Demo',
      joinCode: 'FOKUS1',
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'pelajar@demo.id' },
    update: {
      name: 'Raka (Pelajar)',
      role: 'STUDENT',
      familyId: family.id,
      passwordHash,
      lastActiveAt: new Date(),
    },
    create: {
      name: 'Raka (Pelajar)',
      email: 'pelajar@demo.id',
      passwordHash,
      role: 'STUDENT',
      familyId: family.id,
      points: 40,
      streak: 3,
      lastCompletedDate: new Date(),
      lastActiveAt: new Date(),
    },
  });

  const parent = await prisma.user.upsert({
    where: { email: 'ortu@demo.id' },
    update: {
      name: 'Ibu Sari (Orang Tua)',
      role: 'PARENT',
      familyId: family.id,
      passwordHash,
      lastActiveAt: new Date(),
    },
    create: {
      name: 'Ibu Sari (Orang Tua)',
      email: 'ortu@demo.id',
      passwordHash,
      role: 'PARENT',
      familyId: family.id,
      lastActiveAt: new Date(),
    },
  });

  const existingTask = await prisma.studyTask.findFirst({
    where: { familyId: family.id, studentId: student.id },
  });

  if (!existingTask) {
    await prisma.studyTask.create({
      data: {
        familyId: family.id,
        studentId: student.id,
        title: 'Tugas Pemrograman Web — API & Autentikasi',
        steps: {
          create: [
            { title: 'Baca ulang soal studi kasus 5 menit', order: 1, isDone: true },
            { title: 'Buat struktur tabel & endpoint login', order: 2, isDone: false },
            { title: 'Uji coba request & rapikan kode', order: 3, isDone: false },
          ],
        },
      },
    });
  }

  const existingErrand = await prisma.parentErrand.findFirst({
    where: { familyId: family.id, status: 'QUEUED' },
  });

  if (!existingErrand) {
    await prisma.parentErrand.create({
      data: {
        familyId: family.id,
        createdById: parent.id,
        title: 'Tolong beli galon air mineral',
        note: 'Dikerjakan nanti pas jam jeda belajar ya.',
        priority: 'NORMAL',
        status: 'QUEUED',
      },
    });
  }

  const existingRewards = await prisma.familyReward.count({
    where: { familyId: family.id },
  });

  if (existingRewards === 0) {
    await prisma.familyReward.createMany({
      data: [
        {
          familyId: family.id,
          createdById: parent.id,
          title: 'Waktu Main Game 1 Jam',
          costPoints: 30,
        },
        {
          familyId: family.id,
          createdById: parent.id,
          title: 'Bebas Tugas Rumah 1x',
          costPoints: 50,
        },
      ],
    });
  }

  console.log('Seed selesai:', {
    family: family.joinCode,
    student: student.email,
    parent: parent.email,
  });
}

main()
  .catch((error) => {
    console.error('Gagal melakukan seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
