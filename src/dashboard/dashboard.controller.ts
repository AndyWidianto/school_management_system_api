import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import { DashboardService } from "./dashboard.service.js";
import { AuthGuard } from "@nestjs/passport";


@Controller("dashboard")
@UseGuards(AuthGuard("jwt"))
export class DashboardController {
    constructor(private readonly service: DashboardService) { }

    @Get("/metrics")
    getDashboard(@Req() req: any) {
        return this.service.getDashboard(req.user)
    }
}