import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LocationTrackingService } from './location-tracking.service';
import { UpdateLocationDto } from './dto/update-location.dto';

@ApiTags('location-tracking')
@Controller('location-tracking')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LocationTrackingController {
  constructor(private readonly locationTrackingService: LocationTrackingService) {}

  @Post('update')
  @ApiOperation({ summary: 'Update current location for an active ride' })
  @ApiResponse({ status: 201, description: 'Location updated successfully' })
  updateLocation(@Request() req, @Body() updateDto: UpdateLocationDto) {
    return this.locationTrackingService.updateLocation(req.user.id, updateDto);
  }

  @Get('ride/:rideId/current')
  @ApiOperation({ summary: 'Get current location of a ride' })
  @ApiResponse({ status: 200, description: 'Current ride location' })
  getRideLocation(@Request() req, @Param('rideId') rideId: string) {
    return this.locationTrackingService.getRideLocation(rideId, req.user.id);
  }

  @Get('ride/:rideId/route')
  @ApiOperation({ summary: 'Get complete route tracking for a ride' })
  @ApiResponse({ status: 200, description: 'Ride route tracking' })
  getRideRoute(@Request() req, @Param('rideId') rideId: string) {
    return this.locationTrackingService.getRideRoute(rideId, req.user.id);
  }
}
