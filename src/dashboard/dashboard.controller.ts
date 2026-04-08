import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('rider')
  @ApiOperation({ summary: 'Get rider dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Rider dashboard data' })
  getRiderDashboard(@Request() req) {
    return this.dashboardService.getRiderDashboard(req.user.id);
  }

  @Get('passenger')
  @ApiOperation({ summary: 'Get passenger dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Passenger dashboard data' })
  getPassengerDashboard(@Request() req) {
    return this.dashboardService.getPassengerDashboard(req.user.id);
  }
}
