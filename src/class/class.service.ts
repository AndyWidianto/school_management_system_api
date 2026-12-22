import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import type { CreateClassDto } from "./dto/create-class.dto.js";
import type { UpdateClassDto } from "./dto/update-class.dto.js";
import type { QueryClassDto } from "./dto/query-class.dto.js";
import { Role } from "../generated/prisma/enums.js";
import { Prisma } from "../generated/prisma/client.js";

export interface AuthenticatedUser {
  id: number;
  email: string;
  name: string | null;
  role: Role;
  teacherId: number | null;
}

@Injectable()
export class ClassService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureAdmin(user: AuthenticatedUser): void {
    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException("Hanya ADMIN yang dapat mengelola data kelas");
    }
  }

  private async ensureTeacherExists(teacherId: number): Promise<void> {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id: teacherId },
      select: { id: true },
    });

    if (!teacher) {
      throw new NotFoundException(`Teacher dengan id ${teacherId} tidak ditemukan`);
    }
  }

  async create(dto: CreateClassDto, user: AuthenticatedUser) {
    this.ensureAdmin(user);
    await this.ensureTeacherExists(dto.teacherId);

    return this.prisma.class.create({
      data: {
        name: dto.name.trim(),
        gradeLevel: dto.gradeLevel,
        academicYear: dto.academicYear.trim(),
        teacherId: dto.teacherId,
      },
      include: {
        teacher: {
          select: { id: true, nip: true, name: true, email: true },
        },
        _count: { select: { students: true } },
      },
    });
  }

  async findAll(query: QueryClassDto, user: AuthenticatedUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ClassWhereInput = {};

    if (user.role === Role.GURU) {
      if (!user.teacherId) {
        throw new ForbiddenException("Akun GURU belum terhubung ke data Teacher");
      }
      where.teacherId = user.teacherId;
    }

    if (query.academicYear) {
      where.academicYear = query.academicYear.trim();
    }

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { teacher: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.class.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ gradeLevel: "asc" }, { name: "asc" }],
        include: {
          teacher: {
            select: { id: true, nip: true, name: true },
          },
          _count: { select: { students: true } },
        },
      }),
      this.prisma.class.count({ where }),
    ]);

    const data = items.map(item => ({...item, totalStudents: item._count.students }));
    return {
      data: data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, user: AuthenticatedUser) {
    const cls = await this.prisma.class.findUnique({
      where: { id },
      include: {
        teacher: {
          select: { id: true, nip: true, name: true, email: true, phone: true },
        },
        students: {
          orderBy: { name: "asc" },
          select: { id: true, nis: true, name: true, gender: true },
        },
        _count: { select: { students: true } },
      },
    });

    if (!cls) {
      throw new NotFoundException(`Class dengan id ${id} tidak ditemukan`);
    }

    if (user.role === Role.GURU) {
      if (!user.teacherId || cls.teacherId !== user.teacherId) {
        throw new ForbiddenException("Anda tidak memiliki akses ke kelas ini");
      }
    }

    return cls;
  }

  async update(id: number, dto: UpdateClassDto, user: AuthenticatedUser) {
    this.ensureAdmin(user);

    const existing = await this.prisma.class.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(`Class dengan id ${id} tidak ditemukan`);
    }

    if (dto.teacherId !== undefined) {
      await this.ensureTeacherExists(dto.teacherId);
    }

    return this.prisma.class.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.gradeLevel !== undefined && { gradeLevel: dto.gradeLevel }),
        ...(dto.academicYear !== undefined && {
          academicYear: dto.academicYear.trim(),
        }),
        ...(dto.teacherId !== undefined && { teacherId: dto.teacherId }),
      },
      include: {
        teacher: {
          select: { id: true, nip: true, name: true, email: true },
        },
        _count: { select: { students: true } },
      },
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    this.ensureAdmin(user);

    const existing = await this.prisma.class.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(`Class dengan id ${id} tidak ditemukan`);
    }

    try {
      await this.prisma.class.delete({ where: { id } });
      return { message: "Kelas berhasil dihapus", id };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2003"
      ) {
        throw new ConflictException(
          "Kelas tidak dapat dihapus karena masih memiliki siswa terdaftar",
        );
      }
      throw err;
    }
  }
}