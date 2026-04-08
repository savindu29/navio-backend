import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RideRequestsService } from './ride-requests.service';
import { CreateRideRequestDto } from './dto/create-ride-request.dto';
import { RideRequest } from './entities/ride-request.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('ride-requests')
@Controller('ride-requests')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class RideRequestsController {
  constructor(private readonly rideRequestsService: RideRequestsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Request to join a ride (Passenger)' })
  @ApiResponse({
    status: 201,
    description: 'Ride request created successfully',
    type: RideRequest,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request or not enough seats',
  })
  async create(
    @GetUser() user: User,
    @Body() createRideRequestDto: CreateRideRequestDto,
  ): Promise<RideRequest> {
    return this.rideRequestsService.create(user.id, createRideRequestDto);
  }

  @Get('my-requests')
  @ApiOperation({ summary: 'Get all ride requests for current user (as passenger)' })
  @ApiResponse({
    status: 200,
    description: 'List of ride requests',
    type: [RideRequest],
  })
  async getMyRequests(@GetUser() user: User): Promise<RideRequest[]> {
    return this.rideRequestsService.getMyRequests(user.id);
  }

  @Get('ride/:rideId')
  @ApiOperation({ summary: 'Get all requests for a specific ride (Driver only)' })
  @ApiResponse({
    status: 200,
    description: 'List of ride requests',
    type: [RideRequest],
  })
  async getRideRequests(
    @Param('rideId') rideId: string,
    @GetUser() user: User,
  ): Promise<RideRequest[]> {
    return this.rideRequestsService.getRideRequests(rideId, user.id);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a ride request (Driver only)' })
  @ApiResponse({
    status: 200,
    description: 'Ride request approved',
    type: RideRequest,
  })
  @ApiResponse({
    status: 403,
    description: 'Not the driver of this ride',
  })
  async approveRequest(
    @Param('id') id: string,
    @GetUser() user: User,
  ): Promise<RideRequest> {
    return this.rideRequestsService.approveRequest(id, user.id);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a ride request (Driver only)' })
  @ApiResponse({
    status: 200,
    description: 'Ride request rejected',
    type: RideRequest,
  })
  async rejectRequest(
    @Param('id') id: string,
    @GetUser() user: User,
  ): Promise<RideRequest> {
    return this.rideRequestsService.rejectRequest(id, user.id);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel a ride request (Passenger only)' })
  @ApiResponse({
    status: 204,
    description: 'Ride request cancelled',
  })
  async cancelRequest(@Param('id') id: string, @GetUser() user: User): Promise<void> {
    return this.rideRequestsService.cancelRequest(id, user.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get ride history (both as driver and passenger)' })
  @ApiResponse({
    status: 200,
    description: 'Ride history',
    schema: {
      type: 'object',
      properties: {
        asDriver: {
          type: 'array',
          description: 'Rides where user is the driver',
        },
        asPassenger: {
          type: 'array',
          description: 'Rides where user is a passenger',
        },
      },
    },
  })
  async getRideHistory(@GetUser() user: User) {
    return this.rideRequestsService.getRideHistory(user.id);
  }
}
