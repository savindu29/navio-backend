import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Ride } from '../rides/entities/ride.entity';
import { RideRequest } from '../rides/entities/ride-request.entity';
import { TrustRating } from '../trust-ratings/entities/trust-rating.entity';
import { Favorite } from '../favorites/entities/favorite.entity';
import { UsersProfileService } from './users-profile.service';
import { UsersProfileController } from './users-profile.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Ride, RideRequest, TrustRating, Favorite]),
  ],
  controllers: [UsersProfileController],
  providers: [UsersProfileService],
  exports: [TypeOrmModule, UsersProfileService],
})
export class UsersModule {}
