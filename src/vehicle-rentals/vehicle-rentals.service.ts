import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { VehicleRental, RentalStatus } from './entities/vehicle-rental.entity';
import { RentalBooking, BookingStatus } from './entities/rental-booking.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { CreateVehicleRentalDto } from './dto/create-vehicle-rental.dto';
import { CreateRentalBookingDto } from './dto/create-rental-booking.dto';

@Injectable()
export class VehicleRentalsService {
  constructor(
    @InjectRepository(VehicleRental)
    private readonly rentalRepository: Repository<VehicleRental>,
    @InjectRepository(RentalBooking)
    private readonly bookingRepository: Repository<RentalBooking>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
  ) {}

  async create(ownerId: string, createDto: CreateVehicleRentalDto): Promise<VehicleRental> {
    // Verify vehicle belongs to user
    const vehicle = await this.vehicleRepository.findOne({
      where: { id: createDto.vehicleId, userId: ownerId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found or does not belong to you');
    }

    // Check if vehicle is already listed for rental
    const existingRental = await this.rentalRepository.findOne({
      where: { vehicleId: createDto.vehicleId, status: RentalStatus.AVAILABLE },
    });

    if (existingRental) {
      throw new BadRequestException('Vehicle is already listed for rental');
    }

    const rental = this.rentalRepository.create({
      ...createDto,
      ownerId,
      status: RentalStatus.AVAILABLE,
    });

    return this.rentalRepository.save(rental);
  }

  async findAll(status?: RentalStatus): Promise<VehicleRental[]> {
    const where = status ? { status } : {};
    return this.rentalRepository.find({
      where,
      relations: ['owner', 'vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<VehicleRental> {
    const rental = await this.rentalRepository.findOne({
      where: { id },
      relations: ['owner', 'vehicle', 'bookings', 'bookings.renter'],
    });

    if (!rental) {
      throw new NotFoundException('Vehicle rental not found');
    }

    return rental;
  }

  async createBooking(
    renterId: string,
    createDto: CreateRentalBookingDto,
  ): Promise<RentalBooking> {
    const rental = await this.rentalRepository.findOne({
      where: { id: createDto.rentalId },
    });

    if (!rental) {
      throw new NotFoundException('Vehicle rental not found');
    }

    if (rental.ownerId === renterId) {
      throw new BadRequestException('You cannot rent your own vehicle');
    }

    if (rental.status !== RentalStatus.AVAILABLE) {
      throw new BadRequestException('Vehicle is not available for rental');
    }

    const startDate = new Date(createDto.startDate);
    const endDate = new Date(createDto.endDate);

    if (startDate >= endDate) {
      throw new BadRequestException('End date must be after start date');
    }

    if (startDate < new Date()) {
      throw new BadRequestException('Start date must be in the future');
    }

    // Check for overlapping bookings
    const overlappingBooking = await this.bookingRepository.findOne({
      where: {
        rentalId: createDto.rentalId,
        status: In([
          BookingStatus.PENDING,
          BookingStatus.CONFIRMED,
          BookingStatus.ACTIVE,
        ]),
        startDate: LessThanOrEqual(endDate),
        endDate: MoreThanOrEqual(startDate),
      },
    });

    if (overlappingBooking) {
      throw new BadRequestException('Vehicle is already booked for this period');
    }

    // Calculate total price
    const totalPrice = rental.pricePerPeriod * createDto.numberOfPeriods;

    const booking = this.bookingRepository.create({
      ...createDto,
      rentalId: createDto.rentalId,
      renterId,
      startDate,
      endDate,
      totalPrice,
      status: BookingStatus.PENDING,
    });

    return this.bookingRepository.save(booking);
  }

  async confirmBooking(bookingId: string, ownerId: string): Promise<RentalBooking> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['rental'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.rental.ownerId !== ownerId) {
      throw new ForbiddenException('You are not the owner of this vehicle');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Booking is not pending');
    }

    booking.status = BookingStatus.CONFIRMED;
    const savedBooking = await this.bookingRepository.save(booking);

    // Update rental status if needed
    await this.updateRentalStatus(booking.rentalId);

    return savedBooking;
  }

  async cancelBooking(bookingId: string, userId: string): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['rental', 'renter'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.renterId !== userId && booking.rental.ownerId !== userId) {
      throw new ForbiddenException('You are not authorized to cancel this booking');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed booking');
    }

    booking.status = BookingStatus.CANCELLED;
    await this.bookingRepository.save(booking);

    await this.updateRentalStatus(booking.rentalId);
  }

  async findMyRentals(ownerId: string): Promise<VehicleRental[]> {
    return this.rentalRepository.find({
      where: { ownerId },
      relations: ['vehicle', 'bookings', 'bookings.renter'],
      order: { createdAt: 'DESC' },
    });
  }

  async findMyBookings(renterId: string): Promise<RentalBooking[]> {
    return this.bookingRepository.find({
      where: { renterId },
      relations: ['rental', 'rental.owner', 'rental.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateRentalStatus(rentalId: string): Promise<void> {
    const rental = await this.rentalRepository.findOne({
      where: { id: rentalId },
      relations: ['bookings'],
    });

    if (!rental) return;

    const hasActiveBookings = rental.bookings.some(
      (booking) =>
        booking.status === BookingStatus.CONFIRMED || booking.status === BookingStatus.ACTIVE,
    );

    if (hasActiveBookings && rental.status === RentalStatus.AVAILABLE) {
      rental.status = RentalStatus.RENTED;
      await this.rentalRepository.save(rental);
    } else if (!hasActiveBookings && rental.status === RentalStatus.RENTED) {
      rental.status = RentalStatus.AVAILABLE;
      await this.rentalRepository.save(rental);
    }
  }

  async removeRental(rentalId: string, ownerId: string): Promise<void> {
    const rental = await this.rentalRepository.findOne({
      where: { id: rentalId },
    });

    if (!rental) {
      throw new NotFoundException('Vehicle rental not found');
    }

    if (rental.ownerId !== ownerId) {
      throw new ForbiddenException('You are not the owner of this rental');
    }

    rental.status = RentalStatus.UNAVAILABLE;
    await this.rentalRepository.save(rental);
  }
}
