import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { LocationTrack } from './entities/location-track.entity';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationTrackingService {
  constructor(
    @InjectRepository(LocationTrack)
    private readonly locationTrackRepository: Repository<LocationTrack>,
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
  ) {}

  async updateLocation(userId: string, updateDto: UpdateLocationDto): Promise<LocationTrack> {
    // Verify ride exists and user is the driver
    const ride = await this.rideRepository.findOne({
      where: { id: updateDto.rideId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.driverId !== userId) {
      throw new ForbiddenException('Only the driver can update location');
    }

    // Check if ride is active
    if (ride.status !== RideStatus.ACTIVE && ride.status !== RideStatus.SCHEDULED) {
      throw new BadRequestException('Can only track location for active or scheduled rides');
    }

    // Create location track
    const locationTrack = this.locationTrackRepository.create({
      rideId: updateDto.rideId,
      userId,
      latitude: updateDto.latitude,
      longitude: updateDto.longitude,
      speed: updateDto.speed || null,
      bearing: updateDto.bearing || null,
      accuracy: updateDto.accuracy || null,
    });

    return this.locationTrackRepository.save(locationTrack);
  }

  async getRideLocation(rideId: string, userId: string): Promise<LocationTrack | null> {
    // Verify ride exists
    const ride = await this.rideRepository.findOne({
      where: { id: rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check if user is driver or passenger
    const isDriver = ride.driverId === userId;
    const isPassenger = ride.rideRequests?.some(
      (req) => req.passengerId === userId && req.status === 'approved',
    );

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('You are not authorized to view this ride location');
    }

    // Get latest location (within last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const latestLocation = await this.locationTrackRepository.findOne({
      where: {
        rideId,
        timestamp: MoreThan(fiveMinutesAgo),
      },
      order: { timestamp: 'DESC' },
    });

    return latestLocation;
  }

  async getRideRoute(rideId: string, userId: string): Promise<LocationTrack[]> {
    // Verify ride exists
    const ride = await this.rideRepository.findOne({
      where: { id: rideId },
      relations: ['rideRequests'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check if user is driver or passenger
    const isDriver = ride.driverId === userId;
    const isPassenger = ride.rideRequests?.some(
      (req) => req.passengerId === userId && req.status === 'approved',
    );

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('You are not authorized to view this ride route');
    }

    // Get all location tracks for this ride
    return this.locationTrackRepository.find({
      where: { rideId },
      order: { timestamp: 'ASC' },
    });
  }
}
