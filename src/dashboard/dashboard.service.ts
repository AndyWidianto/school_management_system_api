import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { AuthenticatedUser } from "../auth/strategy/jwt.strategy.js";
import { DashboardMetrics } from "../app.service.js";
import { Role } from "../generated/prisma/enums.js";



@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService) { }


    async getDashboard(user: AuthenticatedUser): Promise<DashboardMetrics> {
        if (user.role === Role.ADMIN) {
            const [totalStudents, totalTeachers, totalClasses, totalUsers] =
                await this.prisma.$transaction([
                    this.prisma.student.count(),
                    this.prisma.teacher.count(),
                    this.prisma.class.count(),
                    this.prisma.user.count(),
                ]);

            return {
                role: Role.ADMIN,
                totalStudents,
                totalTeachers,
                totalClasses,
                totalUsers,
            };
        }

        const teacherId = user.teacherId;

        const [totalStudents, totalClasses, myClasses, myStudents] =
            await this.prisma.$transaction([
                this.prisma.student.count(),
                this.prisma.class.count(),
                teacherId
                    ? this.prisma.class.count({ where: { teacherId } })
                    : this.prisma.class.count({ where: { id: -1 } }),
                teacherId
                    ? this.prisma.student.count({
                        where: { class: { teacherId } },
                    })
                    : this.prisma.student.count({ where: { id: -1 } }),
            ]);

        return {
            role: Role.GURU,
            totalStudents,
            totalClasses,
            myClasses,
            myStudents,
        };
    }
}