import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocationTrack } from './entities/location-track.entity';
import { Ride } from '../rides/entities/ride.entity';
import { LocationTrackingService } from './location-tracking.service';
import { LocationTrackingController } from './location-tracking.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LocationTrack, Ride])],
  controllers: [LocationTrackingController],
  providers: [LocationTrackingService],
  exports: [LocationTrackingService],
})
export class LocationTrackingModule {}
