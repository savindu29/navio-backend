import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Ride, RideStatus } from './entities/ride.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { CreateRideDto } from './dto/create-ride.dto';
import { SearchRidesDto } from './dto/search-rides.dto';
import { MapsService } from '../maps/maps.service';

@Injectable()
export class RidesService {
  constructor(
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    private readonly mapsService: MapsService,
  ) {}

  async create(driverId: string, createRideDto: CreateRideDto): Promise<Ride> {
    // Verify vehicle belongs to user
    const vehicle = await this.vehicleRepository.findOne({
      where: { id: createRideDto.vehicleId, userId: driverId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found or does not belong to you');
    }

    if (!vehicle.isActive) {
      throw new BadRequestException('Vehicle is not active');
    }

    // Check if available seats don't exceed vehicle capacity
    if (createRideDto.availableSeats > vehicle.totalSeats) {
      throw new BadRequestException(
        `Available seats cannot exceed vehicle capacity (${vehicle.totalSeats})`,
      );
    }

    // Check if departure time is in the future
    const departureTime = new Date(createRideDto.departureTime);
    if (departureTime <= new Date()) {
      throw new BadRequestException('Departure time must be in the future');
    }

    // Get route coordinates if not provided
    let routeCoordinates = createRideDto.routeCoordinates;
    if (!routeCoordinates || routeCoordinates.length === 0) {
      const route = await this.mapsService.getRoute(
        { lat: createRideDto.startLatitude, lng: createRideDto.startLongitude },
        { lat: createRideDto.endLatitude, lng: createRideDto.endLongitude },
      );
      routeCoordinates = route.routeCoordinates;
    }

    const ride = this.rideRepository.create({
      ...createRideDto,
      driverId,
      routeCoordinates: JSON.stringify(routeCoordinates),
      departureTime,
    });

    return this.rideRepository.save(ride);
  }

  async searchRides(searchDto: SearchRidesDto): Promise<Ride[]> {
    const queryBuilder = this.rideRepository
      .createQueryBuilder('ride')
      .leftJoinAndSelect('ride.driver', 'driver')
      .leftJoinAndSelect('ride.vehicle', 'vehicle')
      .where('ride.status IN (:...statuses)', {
        statuses: [RideStatus.SCHEDULED, RideStatus.ACTIVE],
      })
      .andWhere('ride.availableSeats > 0')
      .andWhere('ride.departureTime >= :now', { now: new Date() });

    // Filter by price if provided
    if (searchDto.maxPrice !== undefined) {
      queryBuilder.andWhere('ride.pricePerSeat <= :maxPrice', {
        maxPrice: searchDto.maxPrice,
      });
    }

    // Filter by seats if provided
    if (searchDto.seatsNeeded !== undefined) {
      queryBuilder.andWhere('ride.availableSeats >= :seatsNeeded', {
        seatsNeeded: searchDto.seatsNeeded,
      });
    }

    // Filter by departure date if provided
    if (searchDto.departureDate) {
      const startDate = new Date(searchDto.departureDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(searchDto.departureDate);
      endDate.setHours(23, 59, 59, 999);

      queryBuilder.andWhere('ride.departureTime BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    // Basic proximity search (can be enhanced with proper geospatial queries)
    // For now, we'll return all active rides and let frontend filter by route
    const rides = await queryBuilder
      .orderBy('ride.departureTime', 'ASC')
      .getMany();

    // Filter rides that are on or near the route
    // This is a simplified version - in production, use PostGIS for proper geospatial queries
    return rides.filter((ride) => this.isRideOnRoute(ride, searchDto));
  }

  private isRideOnRoute(ride: Ride, search: SearchRidesDto): boolean {
    // Simplified route matching - check if start/end points are reasonably close
    // In production, use proper geospatial calculations or map service APIs
    const startDistance = this.calculateDistance(
      ride.startLatitude,
      ride.startLongitude,
      search.startLatitude,
      search.startLongitude,
    );

    const endDistance = this.calculateDistance(
      ride.endLatitude,
      ride.endLongitude,
      search.endLatitude,
      search.endLongitude,
    );

    // Allow rides within 50km of start/end points (configurable)
    const maxDistance = 50; // kilometers
    return startDistance <= maxDistance && endDistance <= maxDistance;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    // Haversine formula to calculate distance between two points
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

  async findAllByDriver(driverId: string): Promise<Ride[]> {
    return this.rideRepository.find({
      where: { driverId },
      relations: ['vehicle', 'rideRequests', 'rideRequests.passenger'],
      order: { departureTime: 'DESC' },
    });
  }

  async findOne(id: string, userId?: string): Promise<Ride> {
    const ride = await this.rideRepository.findOne({
      where: { id },
      relations: ['driver', 'vehicle', 'rideRequests', 'rideRequests.passenger'],
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // If userId provided, check if user has access (driver or passenger)
    if (userId) {
      const isDriver = ride.driverId === userId;
      const isPassenger = ride.rideRequests?.some(
        (req) => req.passengerId === userId && req.status === 'approved',
      );

      if (!isDriver && !isPassenger) {
        throw new ForbiddenException('You do not have access to this ride');
      }
    }

    return ride;
  }

  async updateStatus(
    id: string,
    driverId: string,
    status: RideStatus,
  ): Promise<Ride> {
    const ride = await this.rideRepository.findOne({
      where: { id, driverId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found or you are not the driver');
    }

    ride.status = status;
    return this.rideRepository.save(ride);
  }

  async cancel(id: string, driverId: string): Promise<void> {
    const ride = await this.updateStatus(id, driverId, RideStatus.CANCELLED);
    // Additional logic for handling cancellations (notify passengers, etc.)
  }
}
