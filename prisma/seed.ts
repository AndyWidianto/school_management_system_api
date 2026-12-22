import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { Role } from '../src/generated/prisma/enums.js';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run the seed script');
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

const DEFAULT_PASSWORD = 'password123';
const ADMIN_EMAIL = 'admin@school.test';
const ADMIN_PASSWORD = 'admin123';

async function upsertClass(input: {
  name: string;
  gradeLevel: number;
  academicYear: string;
  teacherId: number;
}) {
  const existing = await prisma.class.findFirst({
    where: {
      name: input.name,
      gradeLevel: input.gradeLevel,
      academicYear: input.academicYear,
      teacherId: input.teacherId,
    },
  });

  if (existing) {
    return prisma.class.update({
      where: { id: existing.id },
      data: input,
    });
  }

  return prisma.class.create({ data: input });
}

async function main() {
  const teacherPasswordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const adminPasswordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      name: 'Administrator',
      role: Role.ADMIN,
      password: adminPasswordHash,
    },
    create: {
      email: ADMIN_EMAIL,
      password: adminPasswordHash,
      name: 'Administrator',
      role: Role.ADMIN,
    },
  });

  const teacherData = [
    {
      nip: '198001012005011001',
      name: 'Budi Santoso',
      email: 'budi.santoso@school.test',
      phone: '081234567890',
      address: 'Jl. Merdeka No. 1, Jakarta',
    },
    {
      nip: '198502022010012002',
      name: 'Siti Aminah',
      email: 'siti.aminah@school.test',
      phone: '081234567891',
      address: 'Jl. Sudirman No. 2, Jakarta',
    },
  ];

  const teachers = [];

  for (const data of teacherData) {
    const teacher = await prisma.teacher.upsert({
      where: { nip: data.nip },
      update: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
      },
      create: data,
    });

    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        role: Role.GURU,
        password: teacherPasswordHash,
        teacherId: teacher.id,
      },
      create: {
        email: data.email,
        password: teacherPasswordHash,
        name: data.name,
        role: Role.GURU,
        teacherId: teacher.id,
      },
    });

    teachers.push({ teacher, user });
  }

  const classData = [
    {
      name: 'X-A',
      gradeLevel: 10,
      academicYear: '2025/2026',
      teacherId: teachers[0].teacher.id,
    },
    {
      name: 'XI-B',
      gradeLevel: 11,
      academicYear: '2025/2026',
      teacherId: teachers[1].teacher.id,
    },
  ];

  const classes = [];

  for (const data of classData) {
    const classroom = await upsertClass(data);
    classes.push(classroom);
  }

  const studentData = [
    {
      nis: '20250001',
      name: 'Andi Pratama',
      gender: 'L',
      birthDate: new Date('2009-01-15'),
      address: 'Jl. Melati No. 10, Jakarta',
      classId: classes[0].id,
    },
    {
      nis: '20250002',
      name: 'Dewi Lestari',
      gender: 'P',
      birthDate: new Date('2009-03-20'),
      address: 'Jl. Mawar No. 11, Jakarta',
      classId: classes[0].id,
    },
    {
      nis: '20250003',
      name: 'Rizky Hidayat',
      gender: 'L',
      birthDate: new Date('2008-07-05'),
      address: 'Jl. Anggrek No. 12, Jakarta',
      classId: classes[1].id,
    },
    {
      nis: '20250004',
      name: 'Putri Rahmawati',
      gender: 'P',
      birthDate: new Date('2008-11-30'),
      address: 'Jl. Kenanga No. 13, Jakarta',
      classId: classes[1].id,
    },
  ];

  for (const data of studentData) {
    await prisma.student.upsert({
      where: { nis: data.nis },
      update: {
        name: data.name,
        gender: data.gender,
        birthDate: data.birthDate,
        address: data.address,
        classId: data.classId,
      },
      create: data,
    });
  }

  console.log('Seed completed successfully');
  console.log(`Admin user: ${adminUser.email}`);
  console.log(`Teachers: ${teachers.length}`);
  console.log(`Classes: ${classes.length}`);
  console.log(`Students: ${studentData.length}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
