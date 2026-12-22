import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service.js';
import { ReportFilterDto } from './dto/report-filter.dto.js';
import { JwtAuthGuard } from '../auth/strategy/jwt-auth.guard.js';
import { RolesGuard } from '../auth/dto/roles.guard.js';
import { Roles } from '../auth/dto/roles.decorator.js';
import { Role } from '../auth/dto/role.enum.js';
import type {
  StudentsByClassReport,
  TeachersByClassReport,
  StudentsWithHomeroomReport,
} from './interfaces/reports.interface.js';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.GURU)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('students-by-class')
  getStudentsByClass(
    @Query() filter: ReportFilterDto,
  ): Promise<StudentsByClassReport> {
    return this.reportsService.getStudentsByClass(filter);
  }

  @Get('teachers-by-class')
  getTeachersByClass(
    @Query() filter: ReportFilterDto,
  ): Promise<TeachersByClassReport> {
    return this.reportsService.getTeachersByClass(filter);
  }

  @Get('students-with-homeroom')
  getStudentsWithHomeroom(
    @Query() filter: ReportFilterDto,
  ): Promise<StudentsWithHomeroomReport> {
    return this.reportsService.getStudentsWithHomeroom(filter);
  }
}
