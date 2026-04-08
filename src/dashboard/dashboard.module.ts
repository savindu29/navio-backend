import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ride } from '../rides/entities/ride.entity';
import { RideRequest } from '../rides/entities/ride-request.entity';
import { GroupRidePost } from '../group-rides/entities/group-ride-post.entity';
import { VehicleRental } from '../vehicle-rentals/entities/vehicle-rental.entity';
import { RentalBooking } from '../vehicle-rentals/entities/rental-booking.entity';
import { Review } from '../reviews/entities/review.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Ride,
      RideRequest,
      GroupRidePost,
      VehicleRental,
      RentalBooking,
      Review,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
