import { Module } from "@nestjs/common";
import { ClassService } from "./class.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { ClassController } from "./class.controller.js";



@Module({
    providers: [ClassService],
    imports: [PrismaModule],
    controllers: [ClassController]
})
export class ClassModule {}