import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { StudentService } from './student.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { FindStudentDto } from './dto/find-student.dto.js';
import { JwtAuthGuard } from '../auth/strategy/jwt-auth.guard.js';

@Controller('student')
@UseGuards(JwtAuthGuard)
export class StundentController {
  constructor(private readonly studentService: StudentService) { }

  @Get()
  findAll(@Query() query: FindStudentDto, @Req() req: any) {
    return this.studentService.findAll(query, req.user);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentService.findOne(id);
  }

  @Post()
  create(@Body() createStudentDto: CreateStudentDto, @Req() req: any) {
    return this.studentService.create(createStudentDto, req.user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStudentDto: UpdateStudentDto,
    @Req() req: any
  ) {
    return this.studentService.update(id, updateStudentDto, req.user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.studentService.remove(id, req.user);
  }
}
