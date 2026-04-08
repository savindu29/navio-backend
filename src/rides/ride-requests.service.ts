import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { RideRequest, RequestStatus } from './entities/ride-request.entity';
import { Ride, RideStatus } from './entities/ride.entity';
import { CreateRideRequestDto } from './dto/create-ride-request.dto';

@Injectable()
export class RideRequestsService {
  constructor(
    @InjectRepository(RideRequest)
    private readonly rideRequestRepository: Repository<RideRequest>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
  ) {}

  async create(
    passengerId: string,
    createRideRequestDto: CreateRideRequestDto,
  ): Promise<RideRequest> {
    // Find the ride
    const ride = await this.rideRepository.findOne({
      where: { id: createRideRequestDto.rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check if ride is still available
    if (ride.status !== RideStatus.SCHEDULED && ride.status !== RideStatus.ACTIVE) {
      throw new BadRequestException('Ride is not available for booking');
    }

    // Check if driver is trying to book their own ride
    if (ride.driverId === passengerId) {
      throw new BadRequestException('You cannot book your own ride');
    }

    // Check if passenger already has a pending or approved request for this ride
    const existingRequest = await this.rideRequestRepository.findOne({
      where: {
        rideId: createRideRequestDto.rideId,
        passengerId,
        status: In([RequestStatus.PENDING, RequestStatus.APPROVED]),
      },
    });

    if (existingRequest) {
      throw new BadRequestException('You already have a request for this ride');
    }

    // Check available seats
    const approvedSeats = ride.rideRequests
      ?.filter((req) => req.status === RequestStatus.APPROVED)
      .reduce((sum, req) => sum + req.seatsRequested, 0) || 0;

    const availableSeats = ride.availableSeats - approvedSeats;

    if (createRideRequestDto.seatsRequested > availableSeats) {
      throw new BadRequestException(
        `Only ${availableSeats} seat(s) available for this ride`,
      );
    }

    const rideRequest = this.rideRequestRepository.create({
      ...createRideRequestDto,
      passengerId,
    });

    return this.rideRequestRepository.save(rideRequest);
  }

  async approveRequest(
    requestId: string,
    driverId: string,
  ): Promise<RideRequest> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
      relations: ['ride', 'passenger'],
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    // Verify driver owns the ride
    if (request.ride.driverId !== driverId) {
      throw new ForbiddenException('You are not the driver of this ride');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    // Check if seats are still available
    const ride = await this.rideRepository.findOne({
      where: { id: request.rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    const approvedSeats = ride.rideRequests
      ?.filter((req) => req.status === RequestStatus.APPROVED && req.id !== requestId)
      .reduce((sum, req) => sum + req.seatsRequested, 0) || 0;

    const availableSeats = ride.availableSeats - approvedSeats;

    if (request.seatsRequested > availableSeats) {
      throw new BadRequestException('Not enough seats available');
    }

    request.status = RequestStatus.APPROVED;
    return this.rideRequestRepository.save(request);
  }

  async rejectRequest(
    requestId: string,
    driverId: string,
  ): Promise<RideRequest> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
      relations: ['ride'],
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    if (request.ride.driverId !== driverId) {
      throw new ForbiddenException('You are not the driver of this ride');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    request.status = RequestStatus.REJECTED;
    return this.rideRequestRepository.save(request);
  }

  async cancelRequest(requestId: string, passengerId: string): Promise<void> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    if (request.passengerId !== passengerId) {
      throw new ForbiddenException('You are not the owner of this request');
    }

    if (request.status === RequestStatus.APPROVED) {
      throw new BadRequestException('Cannot cancel an approved request');
    }

    request.status = RequestStatus.CANCELLED;
    await this.rideRequestRepository.save(request);
  }

  async getRideRequests(rideId: string, driverId: string): Promise<RideRequest[]> {
    const ride = await this.rideRepository.findOne({
      where: { id: rideId, driverId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found or you are not the driver');
    }

    return this.rideRequestRepository.find({
      where: { rideId },
      relations: ['passenger'],
      order: { createdAt: 'DESC' },
    });
  }

  async getMyRequests(passengerId: string): Promise<RideRequest[]> {
    return this.rideRequestRepository.find({
      where: { passengerId },
      relations: ['ride', 'ride.driver', 'ride.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async getRideHistory(userId: string): Promise<{
    asDriver: Ride[];
    asPassenger: RideRequest[];
  }> {
    const ridesAsDriver = await this.rideRepository.find({
      where: { driverId: userId },
      relations: ['vehicle', 'rideRequests', 'rideRequests.passenger'],
      order: { departureTime: 'DESC' },
    });

    const requestsAsPassenger = await this.rideRequestRepository.find({
      where: {
        passengerId: userId,
        status: RequestStatus.APPROVED,
      },
      relations: ['ride', 'ride.driver', 'ride.vehicle'],
      order: { createdAt: 'DESC' },
    });

    return {
      asDriver: ridesAsDriver,
      asPassenger: requestsAsPassenger,
    };
  }
}
