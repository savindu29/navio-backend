import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrustRating } from './entities/trust-rating.entity';
import { Ride } from '../rides/entities/ride.entity';
import { RideRequest } from '../rides/entities/ride-request.entity';
import { TrustRatingsService } from './trust-ratings.service';
import { TrustRatingsController } from './trust-ratings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TrustRating, Ride, RideRequest])],
  controllers: [TrustRatingsController],
  providers: [TrustRatingsService],
  exports: [TrustRatingsService],
})
export class TrustRatingsModule {}
