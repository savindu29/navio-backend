import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { DriverRequest, DriverRequestStatus } from './entities/driver-request.entity';
import { PassengerPost, PassengerPostStatus } from './entities/passenger-post.entity';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { CreateDriverRequestDto } from './dto/create-driver-request.dto';

@Injectable()
export class DriverRequestsService {
  constructor(
    @InjectRepository(DriverRequest)
    private readonly driverRequestRepository: Repository<DriverRequest>,
    @InjectRepository(PassengerPost)
    private readonly passengerPostRepository: Repository<PassengerPost>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
  ) {}

  async create(driverId: string, createDto: CreateDriverRequestDto): Promise<DriverRequest> {
    // Verify passenger post exists
    const post = await this.passengerPostRepository.findOne({
      where: { id: createDto.passengerPostId },
    });

    if (!post) {
      throw new NotFoundException('Passenger post not found');
    }

    if (post.passengerId === driverId) {
      throw new BadRequestException('You cannot send a request to your own post');
    }

    if (post.status !== PassengerPostStatus.OPEN) {
      throw new BadRequestException('Post is not open for requests');
    }

    // Verify ride exists and belongs to driver
    const ride = await this.rideRepository.findOne({
      where: { id: createDto.rideId, driverId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found or does not belong to you');
    }

    if (ride.status !== RideStatus.SCHEDULED && ride.status !== RideStatus.ACTIVE) {
      throw new BadRequestException('Ride is not available');
    }

    // Check if already sent a request
    const existingRequest = await this.driverRequestRepository.findOne({
      where: {
        passengerPostId: createDto.passengerPostId,
        driverId,
      },
    });

    if (existingRequest) {
      throw new BadRequestException('You have already sent a request for this post');
    }

    // Check if ride route matches passenger post (basic validation)
    // You can enhance this with more sophisticated matching logic
    const rideDistance = this.calculateDistance(
      ride.startLatitude,
      ride.startLongitude,
      ride.endLatitude,
      ride.endLongitude,
    );

    const postDistance = this.calculateDistance(
      post.originLat,
      post.originLng,
      post.destinationLat,
      post.destinationLng,
    );

    // Check if price is acceptable
    if (post.maxPricePerSeat && createDto.pricePerSeat > post.maxPricePerSeat) {
      throw new BadRequestException(
        `Price per seat exceeds passenger's maximum (${post.maxPricePerSeat})`,
      );
    }

    // Check available seats
    const availableSeats = ride.availableSeats;
    if (post.seatsNeeded > availableSeats) {
      throw new BadRequestException('Not enough seats available in your ride');
    }

    const request = this.driverRequestRepository.create({
      ...createDto,
      driverId,
      status: DriverRequestStatus.PENDING,
    });

    return this.driverRequestRepository.save(request);
  }

  async findMyRequests(driverId: string): Promise<DriverRequest[]> {
    return this.driverRequestRepository.find({
      where: { driverId },
      relations: ['passengerPost', 'passengerPost.passenger', 'ride'],
      order: { createdAt: 'DESC' },
    });
  }

  async findRequestsForPost(postId: string, passengerId: string): Promise<DriverRequest[]> {
    const post = await this.passengerPostRepository.findOne({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Passenger post not found');
    }

    if (post.passengerId !== passengerId) {
      throw new ForbiddenException('You are not the owner of this post');
    }

    return this.driverRequestRepository.find({
      where: { passengerPostId: postId },
      relations: ['driver', 'ride', 'ride.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async cancelRequest(requestId: string, driverId: string): Promise<void> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    if (request.driverId !== driverId) {
      throw new ForbiddenException('You are not the owner of this request');
    }

    if (request.status === DriverRequestStatus.ACCEPTED) {
      throw new BadRequestException('Cannot cancel an accepted request');
    }

    request.status = DriverRequestStatus.CANCELLED;
    await this.driverRequestRepository.save(request);
  }

  async findMatchingPosts(
    driverId: string,
    rideId: string,
  ): Promise<PassengerPost[]> {
    // Get the ride
    const ride = await this.rideRepository.findOne({
      where: { id: rideId, driverId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found or does not belong to you');
    }

    // Find open passenger posts that might match
    const posts = await this.passengerPostRepository.find({
      where: {
        status: PassengerPostStatus.OPEN,
        departureDate: MoreThan(new Date()),
      },
      relations: ['passenger'],
    });

    // Filter posts that match the ride route (simplified matching)
    const matchingPosts = posts.filter((post) => {
      // Check if departure dates are close (within 2 hours)
      const timeDiff = Math.abs(
        post.departureDate.getTime() - ride.departureTime.getTime(),
      );
      const hoursDiff = timeDiff / (1000 * 60 * 60);

      if (hoursDiff > 2) {
        return false;
      }

      // Check if origin and destination are reasonably close
      const originDistance = this.calculateDistance(
        ride.startLatitude,
        ride.startLongitude,
        post.originLat,
        post.originLng,
      );

      const destDistance = this.calculateDistance(
        ride.endLatitude,
        ride.endLongitude,
        post.destinationLat,
        post.destinationLng,
      );

      // Origin within 10km and destination within 10km
      return originDistance <= 10 && destDistance <= 10;
    });

    return matchingPosts;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }
}
