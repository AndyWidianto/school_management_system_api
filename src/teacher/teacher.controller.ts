import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TeacherService } from './teacher.service.js';
import { CreateGuruDto } from './dto/create-teacher.dto.js';
import { UpdateGuruDto } from './dto/update-teacher.dto.js';
import { FindGuruDto } from './dto/find-teacher.dto.js';

@Controller('teacher')
@UseGuards(AuthGuard('jwt'))
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Get()
  findAll(@Query() query: FindGuruDto, @Req() req: any) {
    return this.teacherService.findAll(query, req.user);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.teacherService.findOne(id, req.user);
  }

  @Post()
  create(@Body() dto: CreateGuruDto, @Req() req: any) {
    const user = req.user;
    return this.teacherService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGuruDto,
    @Req() req: any
  ) {
    const user = req.user;
    return this.teacherService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const user = req.user;
    return this.teacherService.remove(id, user);
  }
}
