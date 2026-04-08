import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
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
import { DriverRequestsService } from './driver-requests.service';
import { CreateDriverRequestDto } from './dto/create-driver-request.dto';

@ApiTags('driver-requests')
@Controller('driver-requests')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DriverRequestsController {
  constructor(private readonly driverRequestsService: DriverRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Send a request to a passenger post (I can take you!)' })
  @ApiResponse({ status: 201, description: 'Driver request sent successfully' })
  create(@Request() req, @Body() createDto: CreateDriverRequestDto) {
    return this.driverRequestsService.create(req.user.id, createDto);
  }

  @Get('my-requests')
  @ApiOperation({ summary: 'Get my driver requests' })
  @ApiResponse({ status: 200, description: 'List of my driver requests' })
  findMyRequests(@Request() req) {
    return this.driverRequestsService.findMyRequests(req.user.id);
  }

  @Get('matching/:rideId')
  @ApiOperation({ summary: 'Find passenger posts that match my ride route' })
  @ApiResponse({ status: 200, description: 'List of matching passenger posts' })
  findMatchingPosts(@Request() req, @Param('rideId') rideId: string) {
    return this.driverRequestsService.findMatchingPosts(req.user.id, rideId);
  }

  @Get('post/:postId')
  @ApiOperation({ summary: 'Get all requests for a passenger post (passenger only)' })
  @ApiResponse({ status: 200, description: 'List of driver requests for the post' })
  findRequestsForPost(@Request() req, @Param('postId') postId: string) {
    return this.driverRequestsService.findRequestsForPost(postId, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a driver request' })
  @ApiResponse({ status: 200, description: 'Driver request cancelled' })
  cancelRequest(@Request() req, @Param('id') id: string) {
    return this.driverRequestsService.cancelRequest(id, req.user.id);
  }
}
