import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrustRating } from './entities/trust-rating.entity';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { RideRequest, RequestStatus } from '../rides/entities/ride-request.entity';
import { CreateTrustRatingDto } from './dto/create-trust-rating.dto';

@Injectable()
export class TrustRatingsService {
  constructor(
    @InjectRepository(TrustRating)
    private readonly trustRatingRepository: Repository<TrustRating>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
    @InjectRepository(RideRequest)
    private readonly rideRequestRepository: Repository<RideRequest>,
  ) {}

  async create(raterId: string, createDto: CreateTrustRatingDto): Promise<TrustRating> {
    // Verify ride exists
    const ride = await this.rideRepository.findOne({
      where: { id: createDto.rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check if ride is completed
    if (ride.status !== RideStatus.COMPLETED) {
      throw new BadRequestException('Can only rate trust after ride is completed');
    }

    // Verify rater was a passenger in this ride
    const rideRequest = await this.rideRequestRepository.findOne({
      where: {
        rideId: createDto.rideId,
        passengerId: raterId,
        status: RequestStatus.APPROVED,
      },
    });

    if (!rideRequest) {
      throw new ForbiddenException('You can only rate trust for rides you participated in');
    }

    // Check if already rated
    const existingRating = await this.trustRatingRepository.findOne({
      where: {
        rideId: createDto.rideId,
        raterId,
      },
    });

    if (existingRating) {
      throw new BadRequestException('You have already rated trust for this ride');
    }

    // Create trust rating for the driver
    const trustRating = this.trustRatingRepository.create({
      ratedUserId: ride.driverId,
      raterId,
      rideId: createDto.rideId,
      rating: createDto.rating,
      comment: createDto.comment || null,
    });

    return this.trustRatingRepository.save(trustRating);
  }

  async getUserTrustRating(userId: string): Promise<{
    averageRating: number;
    totalRatings: number;
    ratings: TrustRating[];
  }> {
    const ratings = await this.trustRatingRepository.find({
      where: { ratedUserId: userId },
      relations: ['rater', 'ride'],
      order: { createdAt: 'DESC' },
    });

    const totalRatings = ratings.length;
    const averageRating =
      totalRatings > 0
        ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / totalRatings
        : 0;

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings,
      ratings,
    };
  }

  async findOne(id: string): Promise<TrustRating> {
    const rating = await this.trustRatingRepository.findOne({
      where: { id },
      relations: ['ratedUser', 'rater', 'ride'],
    });

    if (!rating) {
      throw new NotFoundException('Trust rating not found');
    }

    return rating;
  }

  async findMyRatings(userId: string): Promise<{
    given: TrustRating[];
    received: TrustRating[];
  }> {
    const given = await this.trustRatingRepository.find({
      where: { raterId: userId },
      relations: ['ratedUser', 'ride'],
      order: { createdAt: 'DESC' },
    });

    const received = await this.trustRatingRepository.find({
      where: { ratedUserId: userId },
      relations: ['rater', 'ride'],
      order: { createdAt: 'DESC' },
    });

    return { given, received };
  }
}
