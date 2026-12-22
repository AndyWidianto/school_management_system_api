import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request } from "express";
import { ClassService, type AuthenticatedUser } from "./class.service.js";
import { CreateClassDto } from "./dto/create-class.dto.js";
import { UpdateClassDto } from "./dto/update-class.dto.js";
import { QueryClassDto } from "./dto/query-class.dto.js";

interface AuthRequest extends Request {
  user: AuthenticatedUser;
}

@Controller("class")
@UseGuards(AuthGuard("jwt"))
export class ClassController {
  constructor(private readonly service: ClassService) {}

  @Post()
  create(@Body() dto: CreateClassDto, @Req() req: AuthRequest) {
    return this.service.create(dto, req.user);
  }

  @Get()
  findAll(@Query() query: QueryClassDto, @Req() req: AuthRequest) {
    return this.service.findAll(query, req.user);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseIntPipe) id: number,
    @Req() req: AuthRequest,
  ) {
    return this.service.findOne(id, req.user);
  }

  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateClassDto,
    @Req() req: AuthRequest,
  ) {
    return this.service.update(id, dto, req.user);
  }

  @Delete(":id")
  remove(
    @Param("id", ParseIntPipe) id: number,
    @Req() req: AuthRequest,
  ) {
    return this.service.remove(id, req.user);
  }
}