import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ride } from './entities/ride.entity';
import { RideRequest } from './entities/ride-request.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { MapsModule } from '../maps/maps.module';
import { RidesService } from './rides.service';
import { RideRequestsService } from './ride-requests.service';
import { RidesController } from './rides.controller';
import { RideRequestsController } from './ride-requests.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ride, RideRequest, Vehicle]),
    MapsModule,
  ],
  controllers: [RidesController, RideRequestsController],
  providers: [RidesService, RideRequestsService],
  exports: [RidesService, RideRequestsService],
})
export class RidesModule {}
