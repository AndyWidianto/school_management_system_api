import { Injectable } from '@nestjs/common';
import { AuthenticatedUser } from './auth/strategy/jwt.strategy.js';
import { PrismaService } from './prisma/prisma.service.js';
import { Role } from './generated/prisma/enums.js';

export interface DashboardMetrics {
  role: Role;
  totalStudents: number;
  totalClasses: number;
  totalTeachers?: number;
  totalUsers?: number;
  myClasses?: number;
  myStudents?: number;
}

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) { }
  getHello(): string {
    return 'Hello World!';
  }
}
