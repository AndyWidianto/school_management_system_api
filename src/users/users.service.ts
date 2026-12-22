import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';
import { Role } from '../generated/prisma/enums.js';
import { AuthenticatedUser } from '../auth/strategy/jwt.strategy.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createUserDto: CreateUserDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak. Hanya role admin yang bisa mengakses users");
    }
    const existing = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const { name, role, password, teacherId, ...rest } = createUserDto;

    if (teacherId) {
      const teacher = await this.prisma.teacher.findFirst({
        where: { id: teacherId }
      });
      if (!teacher) {
        throw new NotFoundException(`Guru dengan id ${teacherId} tidak tersedia..`);
      }
    }

    return this.prisma.user.create({
      data: {
        ...rest,
        email: rest.email.trim().toLowerCase(),
        password: hashedPassword,
        name: name || null,
        role: role ? (role as Role) : Role.GURU,
        teacherId: teacherId
      },
    });
  }

  async findAll(query: QueryUserDto, user: AuthenticatedUser) {

    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak. Hanya role admin yang bisa mengakses users");
    }
    const page = Number((query as any).page) || 1;
    const limit = Number((query as any).limit) || 10;
    const skip = (page - 1) * limit;

    const filters: any = { ...(query as any) };
    delete filters.page;
    delete filters.limit;
    delete filters.skip;
    delete filters.take;
    delete filters.offset;

    const where: any = {};
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
      delete filters.search;
    }

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        where[key] = value;
      }
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      }
    };
  }

  async findOne(id: number, payloadUser: AuthenticatedUser) {
    if (payloadUser.role !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak. Hanya role admin yang bisa mengakses users");
    }
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak. Hanya role admin yang bisa mengakses users");
    }
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    const data: any = { ...updateUserDto };
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    if (user.role !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak. Hanya role admin yang bisa mengakses users");
    }
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return this.prisma.user.delete({ where: { id } });
  }
}
