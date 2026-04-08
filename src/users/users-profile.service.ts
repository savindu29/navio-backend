import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, MoreThan } from 'typeorm';
import { User } from './entities/user.entity';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { RideRequest, RequestStatus } from '../rides/entities/ride-request.entity';
import { TrustRating } from '../trust-ratings/entities/trust-rating.entity';
import { Favorite } from '../favorites/entities/favorite.entity';

@Injectable()
export class UsersProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
    @InjectRepository(RideRequest)
    private readonly rideRequestRepository: Repository<RideRequest>,
    @InjectRepository(TrustRating)
    private readonly trustRatingRepository: Repository<TrustRating>,
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
  ) {}

  async getUserProfile(userId: string, viewerId?: string): Promise<{
    user: Omit<User, 'password'>;
    trustRating: {
      averageRating: number;
      totalRatings: number;
    };
    currentRides: Ride[];
    upcomingRides: Ride[];
    isFavorite: boolean;
    stats: {
      totalRidesAsDriver: number;
      totalRidesAsPassenger: number;
      totalCompletedRides: number;
    };
  }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get trust rating
    const trustRatings = await this.trustRatingRepository.find({
      where: { ratedUserId: userId },
    });
    const totalRatings = trustRatings.length;
    const averageRating =
      totalRatings > 0
        ? trustRatings.reduce((sum, rating) => sum + rating.rating, 0) / totalRatings
        : 0;

    // Get current rides (active or scheduled)
    const currentRides = await this.rideRepository.find({
      where: {
        driverId: userId,
        status: In([RideStatus.ACTIVE, RideStatus.SCHEDULED]),
      },
      relations: ['vehicle', 'rideRequests', 'rideRequests.passenger'],
      order: { departureTime: 'ASC' },
    });

    // Get upcoming rides (scheduled in the future)
    const upcomingRides = await this.rideRepository.find({
      where: {
        driverId: userId,
        status: RideStatus.SCHEDULED,
        departureTime: MoreThan(new Date()),
      },
      relations: ['vehicle'],
      order: { departureTime: 'ASC' },
      take: 10, // Limit to next 10 rides
    });

    // Check if user is favorited by viewer
    let isFavorite = false;
    if (viewerId && viewerId !== userId) {
      const favorite = await this.favoriteRepository.findOne({
        where: { userId: viewerId, favoriteUserId: userId },
      });
      isFavorite = !!favorite;
    }

    // Get stats
    const totalRidesAsDriver = await this.rideRepository.count({
      where: { driverId: userId },
    });

    const totalRidesAsPassenger = await this.rideRequestRepository.count({
      where: {
        passengerId: userId,
        status: RequestStatus.APPROVED,
      },
    });

    const totalCompletedRides = await this.rideRepository.count({
      where: {
        driverId: userId,
        status: RideStatus.COMPLETED,
      },
    });

    // Remove password from user object
    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      trustRating: {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings,
      },
      currentRides,
      upcomingRides,
      isFavorite,
      stats: {
        totalRidesAsDriver,
        totalRidesAsPassenger,
        totalCompletedRides,
      },
    };
  }
}
