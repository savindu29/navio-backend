import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ride, RideStatus } from '../rides/entities/ride.entity';
import { RideRequest, RequestStatus } from '../rides/entities/ride-request.entity';
import { GroupRidePost, GroupRideStatus } from '../group-rides/entities/group-ride-post.entity';
import { VehicleRental, RentalStatus } from '../vehicle-rentals/entities/vehicle-rental.entity';
import { RentalBooking, BookingStatus } from '../vehicle-rentals/entities/rental-booking.entity';
import { Review, ReviewType } from '../reviews/entities/review.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Ride)
    private readonly rideRepository: Repository<Ride>,
    @InjectRepository(RideRequest)
    private readonly rideRequestRepository: Repository<RideRequest>,
    @InjectRepository(GroupRidePost)
    private readonly groupRidePostRepository: Repository<GroupRidePost>,
    @InjectRepository(VehicleRental)
    private readonly rentalRepository: Repository<VehicleRental>,
    @InjectRepository(RentalBooking)
    private readonly bookingRepository: Repository<RentalBooking>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async getRiderDashboard(userId: string): Promise<{
    totalRides: number;
    activeRides: number;
    completedRides: number;
    totalPassengers: number;
    totalEarnings: number;
    averageRating: number;
    recentRides: Ride[];
    upcomingRides: Ride[];
  }> {
    const allRides = await this.rideRepository.find({
      where: { driverId: userId },
      relations: ['rideRequests', 'rideRequests.passenger'],
    });

    const totalRides = allRides.length;
    const activeRides = allRides.filter(
      (ride) => ride.status === RideStatus.SCHEDULED || ride.status === RideStatus.ACTIVE,
    ).length;
    const completedRides = allRides.filter((ride) => ride.status === RideStatus.COMPLETED).length;

    // Calculate total passengers (approved requests)
    const totalPassengers = allRides.reduce((sum, ride) => {
      const approvedRequests = ride.rideRequests?.filter(
        (req) => req.status === RequestStatus.APPROVED,
      ) || [];
      return sum + approvedRequests.reduce((s, req) => s + req.seatsRequested, 0);
    }, 0);

    // Calculate total earnings
    const totalEarnings = allRides.reduce((sum, ride) => {
      const approvedRequests = ride.rideRequests?.filter(
        (req) => req.status === RequestStatus.APPROVED,
      ) || [];
      const earnings = approvedRequests.reduce(
        (s, req) => s + (req.offerPrice || ride.pricePerSeat) * req.seatsRequested,
        0,
      );
      return sum + earnings;
    }, 0);

    // Get average rating as driver
    const driverReviews = await this.reviewRepository.find({
      where: { revieweeId: userId, reviewType: ReviewType.PASSENGER_TO_DRIVER },
    });
    const averageRating =
      driverReviews.length > 0
        ? driverReviews.reduce((sum, review) => sum + review.rating, 0) / driverReviews.length
        : 0;

    // Get recent and upcoming rides
    const recentRides = allRides
      .filter((ride) => ride.status === RideStatus.COMPLETED)
      .sort((a, b) => b.departureTime.getTime() - a.departureTime.getTime())
      .slice(0, 5);

    const upcomingRides = allRides
      .filter(
        (ride) =>
          (ride.status === RideStatus.SCHEDULED || ride.status === RideStatus.ACTIVE) &&
          ride.departureTime > new Date(),
      )
      .sort((a, b) => a.departureTime.getTime() - b.departureTime.getTime())
      .slice(0, 5);

    return {
      totalRides,
      activeRides,
      completedRides,
      totalPassengers,
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      averageRating: Math.round(averageRating * 10) / 10,
      recentRides,
      upcomingRides,
    };
  }

  async getPassengerDashboard(userId: string): Promise<{
    totalRides: number;
    upcomingRides: number;
    completedRides: number;
    totalSpent: number;
    averageRating: number;
    recentRides: RideRequest[];
    upcomingRideRequests: RideRequest[];
    groupRidesJoined: number;
    rentalsBooked: number;
  }> {
    // Ride requests
    const allRideRequests = await this.rideRequestRepository.find({
      where: { passengerId: userId },
      relations: ['ride', 'ride.driver', 'ride.vehicle'],
    });

    const totalRides = allRideRequests.filter(
      (req) => req.status === RequestStatus.APPROVED,
    ).length;
    const upcomingRides = allRideRequests.filter(
      (req) =>
        req.status === RequestStatus.APPROVED &&
        req.ride &&
        req.ride.departureTime > new Date() &&
        (req.ride.status === RideStatus.SCHEDULED || req.ride.status === RideStatus.ACTIVE),
    ).length;
    const completedRides = allRideRequests.filter(
      (req) => req.status === RequestStatus.APPROVED && req.ride?.status === RideStatus.COMPLETED,
    ).length;

    // Calculate total spent
    const totalSpent = allRideRequests
      .filter((req) => req.status === RequestStatus.APPROVED)
      .reduce((sum, req) => {
        const price = req.offerPrice || req.ride?.pricePerSeat || 0;
        return sum + price * req.seatsRequested;
      }, 0);

    // Get average rating as passenger
    const passengerReviews = await this.reviewRepository.find({
      where: { revieweeId: userId, reviewType: ReviewType.DRIVER_TO_PASSENGER },
    });
    const averageRating =
      passengerReviews.length > 0
        ? passengerReviews.reduce((sum, review) => sum + review.rating, 0) / passengerReviews.length
        : 0;

    // Recent and upcoming ride requests
    const recentRides = allRideRequests
      .filter((req) => req.status === RequestStatus.APPROVED && req.ride?.status === RideStatus.COMPLETED)
      .sort((a, b) => (b.ride?.departureTime.getTime() || 0) - (a.ride?.departureTime.getTime() || 0))
      .slice(0, 5);

    const upcomingRideRequests = allRideRequests
      .filter(
        (req) =>
          req.status === RequestStatus.APPROVED &&
          req.ride &&
          req.ride.departureTime > new Date() &&
          (req.ride.status === RideStatus.SCHEDULED || req.ride.status === RideStatus.ACTIVE),
      )
      .sort((a, b) => (a.ride?.departureTime.getTime() || 0) - (b.ride?.departureTime.getTime() || 0))
      .slice(0, 5);

    // Group rides
    const groupRidesJoined = await this.groupRidePostRepository.count({
      where: { organizerId: userId },
    });

    // Vehicle rentals
    const rentalsBooked = await this.bookingRepository.count({
      where: { renterId: userId, status: BookingStatus.CONFIRMED },
    });

    return {
      totalRides,
      upcomingRides,
      completedRides,
      totalSpent: Math.round(totalSpent * 100) / 100,
      averageRating: Math.round(averageRating * 10) / 10,
      recentRides,
      upcomingRideRequests,
      groupRidesJoined,
      rentalsBooked,
    };
  }
}
