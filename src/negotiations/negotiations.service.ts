import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NegotiationHistory, NegotiationType, NegotiationAction } from './entities/negotiation-history.entity';
import { RideRequest, RequestStatus } from '../rides/entities/ride-request.entity';
import { DriverRequest, DriverRequestStatus } from '../passenger-posts/entities/driver-request.entity';
import { CounterOfferDto } from './dto/counter-offer.dto';

@Injectable()
export class NegotiationsService {
  constructor(
    @InjectRepository(NegotiationHistory)
    private readonly negotiationHistoryRepository: Repository<NegotiationHistory>,
    @InjectRepository(RideRequest)
    private readonly rideRequestRepository: Repository<RideRequest>,
    @InjectRepository(DriverRequest)
    private readonly driverRequestRepository: Repository<DriverRequest>,
  ) {}

  // Ride Request Negotiations (Passenger to Driver)
  async counterOfferRideRequest(
    requestId: string,
    userId: string,
    counterOfferDto: CounterOfferDto,
    isDriver: boolean,
  ): Promise<{ request: RideRequest; history: NegotiationHistory }> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
      relations: ['ride'],
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    // Verify user is either driver or passenger
    const isPassenger = request.passengerId === userId;
    const isRideDriver = request.ride.driverId === userId;

    if (!isPassenger && !isRideDriver) {
      throw new ForbiddenException('You are not authorized to negotiate this request');
    }

    if (isDriver && !isRideDriver) {
      throw new ForbiddenException('Only the driver can counter-offer from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can counter-offer from passenger side');
    }

    if (request.status !== RequestStatus.PENDING && request.status !== RequestStatus.NEGOTIATING) {
      throw new BadRequestException('Request is not in a negotiable state');
    }

    // Update request with counter-offer
    if (counterOfferDto.price !== undefined) {
      request.offerPrice = counterOfferDto.price;
    }

    if (counterOfferDto.routeChange !== undefined) {
      request.routeChangeRequest = counterOfferDto.routeChange;
    }

    if (counterOfferDto.altPickupLat !== undefined) {
      request.alternativePickupLatitude = counterOfferDto.altPickupLat;
    }

    if (counterOfferDto.altPickupLng !== undefined) {
      request.alternativePickupLongitude = counterOfferDto.altPickupLng;
    }

    request.status = RequestStatus.NEGOTIATING;
    const updatedRequest = await this.rideRequestRepository.save(request);

    // Create negotiation history entry
    const history = this.negotiationHistoryRepository.create({
      requestId,
      requestType: NegotiationType.RIDE_REQUEST,
      userId,
      action: NegotiationAction.COUNTER_OFFER,
      price: counterOfferDto.price || null,
      routeChange: counterOfferDto.routeChange || null,
      altPickupLat: counterOfferDto.altPickupLat || null,
      altPickupLng: counterOfferDto.altPickupLng || null,
      message: counterOfferDto.message || null,
    });

    const savedHistory = await this.negotiationHistoryRepository.save(history);

    return { request: updatedRequest, history: savedHistory };
  }

  async acceptRideRequest(requestId: string, userId: string, isDriver: boolean): Promise<RideRequest> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
      relations: ['ride'],
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    const isPassenger = request.passengerId === userId;
    const isRideDriver = request.ride.driverId === userId;

    if (isDriver && !isRideDriver) {
      throw new ForbiddenException('Only the driver can accept from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can accept from passenger side');
    }

    if (request.status === RequestStatus.APPROVED) {
      throw new BadRequestException('Request is already approved');
    }

    request.status = RequestStatus.APPROVED;
    const updatedRequest = await this.rideRequestRepository.save(request);

    // Create negotiation history entry
    await this.negotiationHistoryRepository.save({
      requestId,
      requestType: NegotiationType.RIDE_REQUEST,
      userId,
      action: NegotiationAction.ACCEPTED,
      price: request.offerPrice,
      routeChange: request.routeChangeRequest,
      altPickupLat: request.alternativePickupLatitude,
      altPickupLng: request.alternativePickupLongitude,
    });

    return updatedRequest;
  }

  async rejectRideRequest(requestId: string, userId: string, isDriver: boolean): Promise<void> {
    const request = await this.rideRequestRepository.findOne({
      where: { id: requestId },
      relations: ['ride'],
    });

    if (!request) {
      throw new NotFoundException('Ride request not found');
    }

    const isPassenger = request.passengerId === userId;
    const isRideDriver = request.ride.driverId === userId;

    if (isDriver && !isRideDriver) {
      throw new ForbiddenException('Only the driver can reject from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can reject from passenger side');
    }

    request.status = RequestStatus.REJECTED;
    await this.rideRequestRepository.save(request);

    // Create negotiation history entry
    await this.negotiationHistoryRepository.save({
      requestId,
      requestType: NegotiationType.RIDE_REQUEST,
      userId,
      action: NegotiationAction.REJECTED,
    });
  }

  // Driver Request Negotiations (Driver to Passenger)
  async counterOfferDriverRequest(
    requestId: string,
    userId: string,
    counterOfferDto: CounterOfferDto,
    isDriver: boolean,
  ): Promise<{ request: DriverRequest; history: NegotiationHistory }> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
      relations: ['passengerPost'],
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    const isPassenger = request.passengerPost.passengerId === userId;
    const isRequestDriver = request.driverId === userId;

    if (!isPassenger && !isRequestDriver) {
      throw new ForbiddenException('You are not authorized to negotiate this request');
    }

    if (isDriver && !isRequestDriver) {
      throw new ForbiddenException('Only the driver can counter-offer from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can counter-offer from passenger side');
    }

    if (request.status !== DriverRequestStatus.PENDING && request.status !== DriverRequestStatus.NEGOTIATING) {
      throw new BadRequestException('Request is not in a negotiable state');
    }

    // Update request with counter-offer
    if (counterOfferDto.price !== undefined) {
      request.pricePerSeat = counterOfferDto.price;
    }

    if (counterOfferDto.routeChange !== undefined) {
      request.routeChangeRequest = counterOfferDto.routeChange;
    }

    if (counterOfferDto.altPickupLat !== undefined) {
      request.alternativePickupLatitude = counterOfferDto.altPickupLat;
    }

    if (counterOfferDto.altPickupLng !== undefined) {
      request.alternativePickupLongitude = counterOfferDto.altPickupLng;
    }

    if (counterOfferDto.message !== undefined) {
      request.message = counterOfferDto.message;
    }

    request.status = DriverRequestStatus.NEGOTIATING;
    const updatedRequest = await this.driverRequestRepository.save(request);

    // Create negotiation history entry
    const history = this.negotiationHistoryRepository.create({
      requestId,
      requestType: NegotiationType.DRIVER_REQUEST,
      userId,
      action: NegotiationAction.COUNTER_OFFER,
      price: counterOfferDto.price || null,
      routeChange: counterOfferDto.routeChange || null,
      altPickupLat: counterOfferDto.altPickupLat || null,
      altPickupLng: counterOfferDto.altPickupLng || null,
      message: counterOfferDto.message || null,
    });

    const savedHistory = await this.negotiationHistoryRepository.save(history);

    return { request: updatedRequest, history: savedHistory };
  }

  async acceptDriverRequest(requestId: string, userId: string, isDriver: boolean): Promise<DriverRequest> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
      relations: ['passengerPost'],
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    const isPassenger = request.passengerPost.passengerId === userId;
    const isRequestDriver = request.driverId === userId;

    if (isDriver && !isRequestDriver) {
      throw new ForbiddenException('Only the driver can accept from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can accept from passenger side');
    }

    if (request.status === DriverRequestStatus.ACCEPTED) {
      throw new BadRequestException('Request is already accepted');
    }

    request.status = DriverRequestStatus.ACCEPTED;
    const updatedRequest = await this.driverRequestRepository.save(request);

    // Create negotiation history entry
    await this.negotiationHistoryRepository.save({
      requestId,
      requestType: NegotiationType.DRIVER_REQUEST,
      userId,
      action: NegotiationAction.ACCEPTED,
      price: request.pricePerSeat,
      routeChange: request.routeChangeRequest,
      altPickupLat: request.alternativePickupLatitude,
      altPickupLng: request.alternativePickupLongitude,
      message: request.message,
    });

    return updatedRequest;
  }

  async rejectDriverRequest(requestId: string, userId: string, isDriver: boolean): Promise<void> {
    const request = await this.driverRequestRepository.findOne({
      where: { id: requestId },
      relations: ['passengerPost'],
    });

    if (!request) {
      throw new NotFoundException('Driver request not found');
    }

    const isPassenger = request.passengerPost.passengerId === userId;
    const isRequestDriver = request.driverId === userId;

    if (isDriver && !isRequestDriver) {
      throw new ForbiddenException('Only the driver can reject from driver side');
    }

    if (!isDriver && !isPassenger) {
      throw new ForbiddenException('Only the passenger can reject from passenger side');
    }

    request.status = DriverRequestStatus.REJECTED;
    await this.driverRequestRepository.save(request);

    // Create negotiation history entry
    await this.negotiationHistoryRepository.save({
      requestId,
      requestType: NegotiationType.DRIVER_REQUEST,
      userId,
      action: NegotiationAction.REJECTED,
    });
  }

  async getNegotiationHistory(
    requestId: string,
    requestType: NegotiationType,
    userId: string,
  ): Promise<NegotiationHistory[]> {
    // Verify user has access to this request
    if (requestType === NegotiationType.RIDE_REQUEST) {
      const request = await this.rideRequestRepository.findOne({
        where: { id: requestId },
        relations: ['ride'],
      });

      if (!request) {
        throw new NotFoundException('Ride request not found');
      }

      if (request.passengerId !== userId && request.ride.driverId !== userId) {
        throw new ForbiddenException('You are not authorized to view this negotiation history');
      }
    } else {
      const request = await this.driverRequestRepository.findOne({
        where: { id: requestId },
        relations: ['passengerPost'],
      });

      if (!request) {
        throw new NotFoundException('Driver request not found');
      }

      if (request.driverId !== userId && request.passengerPost.passengerId !== userId) {
        throw new ForbiddenException('You are not authorized to view this negotiation history');
      }
    }

    return this.negotiationHistoryRepository.find({
      where: { requestId, requestType },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }
}
