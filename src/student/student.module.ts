import { Module } from '@nestjs/common';
import { StundentController } from './student.controller.js';
import { StudentService } from './student.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [StundentController],
  providers: [StudentService],
})
export class StudentModule {}
