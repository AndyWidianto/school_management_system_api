import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, Role } from '../generated/prisma/client.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { FindStudentDto } from './dto/find-student.dto.js';
import { AuthenticatedUser } from '../auth/strategy/jwt.strategy.js';

@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(query: FindStudentDto, user: AuthenticatedUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filters: Prisma.StudentWhereInput[] = [];

    if (user.role === Role.GURU) {
      if (!user.teacherId) {
        throw new ForbiddenException('Akun GURU belum terhubung ke data Teacher');
      }

      filters.push({
        class: {
          teacherId: user.teacherId,
        },
      });
    }

    if (query.search?.trim()) {
      const search = query.search.trim();
      filters.push({
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { nis: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    if (query.classId !== undefined) {
      filters.push({ classId: query.classId });
    }

    if (query.gender) {
      filters.push({ gender: query.gender });
    }

    const where: Prisma.StudentWhereInput =
      filters.length > 0 ? { AND: filters } : {};

    const [total, data] = await Promise.all([
      this.prisma.student.count({ where }),
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async findOne(id: number) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) {
      throw new NotFoundException(`Siswa dengan ID ${id} tidak ditemukan`);
    }
    return student;
  }

  async create(dto: CreateStudentDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa menambahkan murid.");
    }
    const existing = await this.prisma.student.findUnique({
      where: { nis: dto.nis },
    });
    if (existing) {
      throw new ConflictException(`Siswa dengan NIS ${dto.nis} sudah ada`);
    }

    if (dto.classId != null) {
      const kelas = await this.prisma.class.findUnique({
        where: { id: dto.classId },
      });
      if (!kelas) {
        throw new NotFoundException(
          `Kelas dengan ID ${dto.classId} tidak ditemukan`,
        );
      }
    }

    return this.prisma.student.create({
      data: {
        nis: dto.nis,
        name: dto.name,
        gender: dto.gender,
        birthDate: new Date(dto.birthDate),
        address: dto.address,
        classId: dto.classId ?? null,
      },
    });
  }

  async update(id: number, dto: UpdateStudentDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa memperbarui murid.");
    }
    const existing = await this.prisma.student.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Siswa dengan ID ${id} tidak ditemukan`);
    }

    if (dto.nis && dto.nis !== existing.nis) {
      const duplicate = await this.prisma.student.findFirst({
        where: { nis: dto.nis, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException(`Siswa dengan NIS ${dto.nis} sudah ada`);
      }
    }

    if (dto.classId !== undefined && dto.classId !== null) {
      const kelas = await this.prisma.class.findUnique({
        where: { id: dto.classId },
      });
      if (!kelas) {
        throw new NotFoundException(
          `Kelas dengan ID ${dto.classId} tidak ditemukan`,
        );
      }
    }

    const data: Prisma.StudentUncheckedUpdateInput = {};

    if (dto.nis !== undefined) data.nis = dto.nis;
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.gender !== undefined) data.gender = dto.gender;
    if (dto.birthDate !== undefined) data.birthDate = new Date(dto.birthDate);
    if (dto.address !== undefined) data.address = dto.address;
    if (dto.classId !== undefined) data.classId = dto.classId;

    return this.prisma.student.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa menghapus murid.");
    }
    const existing = await this.prisma.student.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Siswa dengan ID ${id} tidak ditemukan`);
    }
    return this.prisma.student.delete({ where: { id } });
  }
}
