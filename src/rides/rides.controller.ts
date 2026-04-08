import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { RidesService } from './rides.service';
import { CreateRideDto } from './dto/create-ride.dto';
import { SearchRidesDto } from './dto/search-rides.dto';
import { Ride, RideStatus } from './entities/ride.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('rides')
@Controller('rides')
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new ride (Driver)' })
  @ApiResponse({
    status: 201,
    description: 'Ride created successfully',
    type: Ride,
  })
  @ApiResponse({
    status: 404,
    description: 'Vehicle not found',
  })
  async create(@GetUser() user: User, @Body() createRideDto: CreateRideDto): Promise<Ride> {
    return this.ridesService.create(user.id, createRideDto);
  }

  @Public()
  @Get('search')
  @ApiOperation({ summary: 'Search for available rides (Passenger)' })
  @ApiResponse({
    status: 200,
    description: 'List of available rides',
    type: [Ride],
  })
  async searchRides(@Query() searchDto: SearchRidesDto): Promise<Ride[]> {
    return this.ridesService.searchRides(searchDto);
  }

  @Get('my-rides')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all rides for current user (as driver)' })
  @ApiResponse({
    status: 200,
    description: 'List of user rides',
    type: [Ride],
  })
  async getMyRides(@GetUser() user: User): Promise<Ride[]> {
    return this.ridesService.findAllByDriver(user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get ride by ID' })
  @ApiResponse({
    status: 200,
    description: 'Ride details',
    type: Ride,
  })
  @ApiResponse({
    status: 404,
    description: 'Ride not found',
  })
  async findOne(@Param('id') id: string, @GetUser() user: User): Promise<Ride> {
    return this.ridesService.findOne(id, user.id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update ride status (Driver only)' })
  @ApiQuery({ name: 'status', enum: RideStatus, description: 'New ride status' })
  @ApiResponse({
    status: 200,
    description: 'Ride status updated successfully',
    type: Ride,
  })
  async updateStatus(
    @Param('id') id: string,
    @Query('status') status: RideStatus,
    @GetUser() user: User,
  ): Promise<Ride> {
    return this.ridesService.updateStatus(id, user.id, status);
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel ride (Driver only)' })
  @ApiResponse({
    status: 204,
    description: 'Ride cancelled successfully',
  })
  async cancel(@Param('id') id: string, @GetUser() user: User): Promise<void> {
    return this.ridesService.cancel(id, user.id);
  }
}
