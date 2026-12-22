import { Module } from "@nestjs/common";
import { DashboardService } from "./dashboard.service.js";
import { DashboardController } from "./dashboard.controller.js";
import { PrismaModule } from "../prisma/prisma.module.js";


@Module({
    providers: [DashboardService],
    controllers: [DashboardController],
    imports: [PrismaModule]
})
export class DashboardModule {}