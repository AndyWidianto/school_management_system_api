import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReportFilterDto } from './dto/report-filter.dto.js';
import type {
  StudentsByClassReport,
  TeachersByClassReport,
  StudentsWithHomeroomReport,
} from './interfaces/reports.interface.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudentsByClass(
    filter: ReportFilterDto,
  ): Promise<StudentsByClassReport> {
    const { classId, academicYear, search } = filter;

    const classWhere = {
      ...(classId != null ? { id: classId } : {}),
      ...(academicYear ? { academicYear } : {}),
    };

    const studentWhere = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { nis: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : undefined;

    const classes = await this.prisma.class.findMany({
      where: classWhere,
      select: {
        id: true,
        name: true,
        gradeLevel: true,
        academicYear: true,
        students: {
          where: studentWhere,
          select: {
            id: true,
            nis: true,
            name: true,
            gender: true,
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    });

    return classes.map((cls) => ({
      classInfo: {
        id: cls.id,
        name: cls.name,
        gradeLevel: cls.gradeLevel,
        academicYear: cls.academicYear,
      },
      students: cls.students.map((student) => ({
        studentId: student.id,
        nis: student.nis,
        name: student.name,
        gender: student.gender,
      })),
    }));
  }

  async getTeachersByClass(
    filter: ReportFilterDto,
  ): Promise<TeachersByClassReport> {
    const { classId, academicYear, search } = filter;

    const classWhere = {
      ...(classId != null ? { id: classId } : {}),
      ...(academicYear ? { academicYear } : {}),
      ...(search
        ? {
            teacher: {
              OR: [
                { name: { contains: search, mode: 'insensitive' as const } },
                { nip: { contains: search, mode: 'insensitive' as const } },
              ],
            },
          }
        : {}),
    };

    const classes = await this.prisma.class.findMany({
      where: classWhere,
      select: {
        id: true,
        name: true,
        gradeLevel: true,
        academicYear: true,
        teacher: {
          select: {
            id: true,
            name: true,
            nip: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });

    return classes.map((cls) => ({
      classInfo: {
        id: cls.id,
        name: cls.name,
        gradeLevel: cls.gradeLevel,
        academicYear: cls.academicYear,
      },
      teachers: [
        {
          teacherId: cls.teacher.id,
          name: cls.teacher.name,
          nip: cls.teacher.nip,
          status: 'HOMEROOM_TEACHER' as const,
        },
      ],
    }));
  }

  async getStudentsWithHomeroom(
    filter: ReportFilterDto,
  ): Promise<StudentsWithHomeroomReport> {
    const { classId, academicYear, search } = filter;

    const classWhere = {
      ...(classId != null ? { id: classId } : {}),
      ...(academicYear ? { academicYear } : {}),
    };

    const studentWhere = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { nis: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : undefined;

    const classes = await this.prisma.class.findMany({
      where: classWhere,
      select: {
        id: true,
        name: true,
        gradeLevel: true,
        academicYear: true,
        teacher: {
          select: {
            id: true,
            name: true,
          },
        },
        students: {
          where: studentWhere,
          select: {
            id: true,
            nis: true,
            name: true,
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    });

    return classes.map((cls) => ({
      classInfo: {
        id: cls.id,
        name: cls.name,
        gradeLevel: cls.gradeLevel,
        academicYear: cls.academicYear,
      },
      students: cls.students.map((student) => ({
        studentId: student.id,
        nis: student.nis,
        name: student.name,
        homeroomTeacherId: cls.teacher?.id ?? null,
        homeroomTeacherName: cls.teacher?.name ?? null,
      })),
    }));
  }
}
