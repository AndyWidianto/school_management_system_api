import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { CreateGuruDto } from './dto/create-teacher.dto.js';
import { UpdateGuruDto } from './dto/update-teacher.dto.js';
import { FindGuruDto } from './dto/find-teacher.dto.js';
import { AuthenticatedUser } from '../auth/strategy/jwt.strategy.js';

@Injectable()
export class TeacherService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(query: FindGuruDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa mengelola data guru.");
    }
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.TeacherWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { nip: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.classId !== undefined) {
      where.classes = { some: { id: query.classId } };
    }

    const [total, data] = await Promise.all([
      this.prisma.teacher.count({ where }),
      this.prisma.teacher.findMany({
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
      }
    };
  }

  async findOne(id: number, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa mengelola data guru.");
    }
    const teacher = await this.prisma.teacher.findUnique({ where: { id } });
    if (!teacher) {
      throw new NotFoundException(`Guru dengan ID ${id} tidak ditemukan`);
    }
    return teacher;
  }

  async create(dto: CreateGuruDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa menambahkan guru.");
    }
    const existing = await this.prisma.teacher.findUnique({
      where: { nip: dto.nip },
    });
    if (existing) {
      throw new ConflictException(`Guru dengan NIP ${dto.nip} sudah ada`);
    }

    return this.prisma.teacher.create({
      data: {
        nip: dto.nip,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  async update(id: number, dto: UpdateGuruDto, user: AuthenticatedUser) {
    const existing = await this.prisma.teacher.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Guru dengan ID ${id} tidak ditemukan`);
    }

    if (user.role === "GURU" && user.teacherId !== existing.id) {
      throw new ForbiddenException("Anda tidak di perkenankan merubah data guru lain.");
    }

    if (dto.nip && dto.nip !== existing.nip) {
      const duplicate = await this.prisma.teacher.findFirst({
        where: { nip: dto.nip, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException(`Guru dengan NIP ${dto.nip} sudah ada`);
      }
    }

    const data: Prisma.TeacherUncheckedUpdateInput = {};

    if (dto.nip !== undefined) data.nip = dto.nip;
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.address !== undefined) data.address = dto.address;

    return this.prisma.teacher.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Hanya role admin yang bisa menghapus guru.");
    }
    const existing = await this.prisma.teacher.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Guru dengan ID ${id} tidak ditemukan`);
    }

    const assignedClasses = await this.prisma.class.count({
      where: { teacherId: id },
    });
    if (assignedClasses > 0) {
      throw new ConflictException(
        `Guru dengan ID ${id} masih menjadi wali kelas dan tidak dapat dihapus`,
      );
    }

    return this.prisma.teacher.delete({ where: { id } });
  }
}
