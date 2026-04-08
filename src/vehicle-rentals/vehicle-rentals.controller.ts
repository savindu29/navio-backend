import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VehicleRentalsService } from './vehicle-rentals.service';
import { CreateVehicleRentalDto } from './dto/create-vehicle-rental.dto';
import { CreateRentalBookingDto } from './dto/create-rental-booking.dto';
import { RentalStatus } from './entities/vehicle-rental.entity';

@ApiTags('vehicle-rentals')
@Controller('vehicle-rentals')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VehicleRentalsController {
  constructor(private readonly vehicleRentalsService: VehicleRentalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a vehicle rental listing' })
  @ApiResponse({ status: 201, description: 'Vehicle rental created successfully' })
  create(@Request() req, @Body() createDto: CreateVehicleRentalDto) {
    return this.vehicleRentalsService.create(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all vehicle rentals' })
  @ApiQuery({ name: 'status', required: false, enum: RentalStatus })
  @ApiResponse({ status: 200, description: 'List of vehicle rentals' })
  findAll(@Query('status') status?: RentalStatus) {
    return this.vehicleRentalsService.findAll(status);
  }

  @Get('my-rentals')
  @ApiOperation({ summary: 'Get my vehicle rental listings' })
  @ApiResponse({ status: 200, description: 'List of my vehicle rentals' })
  findMyRentals(@Request() req) {
    return this.vehicleRentalsService.findMyRentals(req.user.id);
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'Get my rental bookings' })
  @ApiResponse({ status: 200, description: 'List of my rental bookings' })
  findMyBookings(@Request() req) {
    return this.vehicleRentalsService.findMyBookings(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a vehicle rental by ID' })
  @ApiResponse({ status: 200, description: 'Vehicle rental details' })
  findOne(@Param('id') id: string) {
    return this.vehicleRentalsService.findOne(id);
  }

  @Post('bookings')
  @ApiOperation({ summary: 'Create a rental booking' })
  @ApiResponse({ status: 201, description: 'Rental booking created successfully' })
  createBooking(@Request() req, @Body() createDto: CreateRentalBookingDto) {
    return this.vehicleRentalsService.createBooking(req.user.id, createDto);
  }

  @Patch('bookings/:id/confirm')
  @ApiOperation({ summary: 'Confirm a rental booking' })
  @ApiResponse({ status: 200, description: 'Booking confirmed' })
  confirmBooking(@Request() req, @Param('id') bookingId: string) {
    return this.vehicleRentalsService.confirmBooking(bookingId, req.user.id);
  }

  @Patch('bookings/:id/cancel')
  @ApiOperation({ summary: 'Cancel a rental booking' })
  @ApiResponse({ status: 200, description: 'Booking cancelled' })
  cancelBooking(@Request() req, @Param('id') bookingId: string) {
    return this.vehicleRentalsService.cancelBooking(bookingId, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a vehicle rental listing' })
  @ApiResponse({ status: 200, description: 'Vehicle rental removed' })
  removeRental(@Request() req, @Param('id') id: string) {
    return this.vehicleRentalsService.removeRental(id, req.user.id);
  }
}
