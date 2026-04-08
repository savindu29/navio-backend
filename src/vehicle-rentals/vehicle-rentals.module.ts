import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleRental } from './entities/vehicle-rental.entity';
import { RentalBooking } from './entities/rental-booking.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { VehicleRentalsService } from './vehicle-rentals.service';
import { VehicleRentalsController } from './vehicle-rentals.controller';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleRental, RentalBooking, Vehicle])],
  controllers: [VehicleRentalsController],
  providers: [VehicleRentalsService],
  exports: [VehicleRentalsService],
})
export class VehicleRentalsModule {}
