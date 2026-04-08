import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, Not } from 'typeorm';
import { PassengerPost, PassengerPostStatus } from './entities/passenger-post.entity';
import { DriverRequest, DriverRequestStatus } from './entities/driver-request.entity';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { RequestStatus } from '../rides/entities/ride-request.entity';
import { CreatePassengerPostDto } from './dto/create-passenger-post.dto';

@Injectable()
export class PassengerPostsService {
  constructor(
    @InjectRepository(PassengerPost)
    private readonly passengerPostRepository: Repository<PassengerPost>,
    @InjectRepository(DriverRequest)
    private readonly driverRequestRepository: Repository<DriverRequest>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
  ) {}

  async create(passengerId: string, createDto: CreatePassengerPostDto): Promise<PassengerPost> {
    const departureDate = new Date(createDto.departureDate);
    if (departureDate <= new Date()) {
      throw new BadRequestException('Departure date must be in the future');
    }

    const post = this.passengerPostRepository.create({
      ...createDto,
      passengerId,
      departureDate,
      status: PassengerPostStatus.OPEN,
    });

    return this.passengerPostRepository.save(post);
  }

  async findAll(status?: PassengerPostStatus): Promise<PassengerPost[]> {
    const where = status ? { status } : {};
    return this.passengerPostRepository.find({
      where,
      relations: ['passenger', 'driverRequests', 'driverRequests.driver', 'driverRequests.ride'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<PassengerPost> {
    const post = await this.passengerPostRepository.findOne({
      where: { id },
      relations: ['passenger', 'driverRequests', 'driverRequests.driver', 'driverRequests.ride', 'driverRequests.ride.vehicle'],
    });

    if (!post) {
      throw new NotFoundException('Passenger post not found');
    }

    return post;
  }

  async findMyPosts(passengerId: string): Promise<PassengerPost[]> {
    return this.passengerPostRepository.find({
      where: { passengerId },
      relations: ['driverRequests', 'driverRequests.driver', 'driverRequests.ride'],
      order: { createdAt: 'DESC' },
    });
  }

  async cancelPost(postId: string, passengerId: string): Promise<void> {
    const post = await this.passengerPostRepository.findOne({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Passenger post not found');
    }

    if (post.passengerId !== passengerId) {
      throw new ForbiddenException('You are not the owner of this post');
    }

    if (post.status === PassengerPostStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed post');
    }

    post.status = PassengerPostStatus.CANCELLED;
    await this.passengerPostRepository.save(post);
  }

  async acceptDriverRequest(
    requestId: string,
    passengerId: string,
  ): Promise<{ post: PassengerPost; request: DriverRequest }> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
      relations: ['passengerPost', 'ride'],
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    if (request.passengerPost.passengerId !== passengerId) {
      throw new ForbiddenException('You are not the owner of this post');
    }

    if (request.status !== DriverRequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    // Check if post is still open
    if (request.passengerPost.status !== PassengerPostStatus.OPEN) {
      throw new BadRequestException('Post is no longer open for requests');
    }

    // Check if ride is still available
    const ride = await this.rideRepository.findOne({
      where: { id: request.rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status !== RideStatus.SCHEDULED && ride.status !== RideStatus.ACTIVE) {
      throw new BadRequestException('Ride is not available');
    }

    // Check available seats
    const approvedSeats = ride.rideRequests?.filter(
      (req) => req.status === RequestStatus.APPROVED,
    ).reduce((sum, req) => sum + req.seatsRequested, 0) || 0;

    const availableSeats = ride.availableSeats - approvedSeats;

    if (request.passengerPost.seatsNeeded > availableSeats) {
      throw new BadRequestException('Not enough seats available in the ride');
    }

    // Accept the request
    request.status = DriverRequestStatus.ACCEPTED;
    await this.driverRequestRepository.save(request);

    // Update post status
    request.passengerPost.status = PassengerPostStatus.MATCHED;
    request.passengerPost.matchedRideId = request.rideId;
    await this.passengerPostRepository.save(request.passengerPost);

    // Reject all other pending requests for this post
    const otherRequests = await this.driverRequestRepository.find({
      where: {
        passengerPostId: request.passengerPostId,
        id: Not(requestId),
        status: DriverRequestStatus.PENDING,
      },
    });

    for (const otherRequest of otherRequests) {
      otherRequest.status = DriverRequestStatus.REJECTED;
      await this.driverRequestRepository.save(otherRequest);
    }

    return {
      post: request.passengerPost,
      request,
    };
  }

  async rejectDriverRequest(requestId: string, passengerId: string): Promise<void> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
      relations: ['passengerPost'],
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    if (request.passengerPost.passengerId !== passengerId) {
      throw new ForbiddenException('You are not the owner of this post');
    }

    if (request.status !== DriverRequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    request.status = DriverRequestStatus.REJECTED;
    await this.driverRequestRepository.save(request);
  }
}
