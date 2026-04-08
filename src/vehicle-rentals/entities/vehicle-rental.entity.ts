import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { RentalBooking } from './rental-booking.entity';

export enum RentalStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  UNAVAILABLE = 'unavailable',
}

export enum RentalPeriod {
  HOURLY = 'hourly',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

@Entity('vehicle_rentals')
@Index(['ownerId'])
@Index(['vehicleId'])
@Index(['status'])
export class VehicleRental {
  @ApiProperty({ example: '1', description: 'Rental listing ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @Column({ name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @ApiProperty({ example: 50.0, description: 'Price per period' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'price_per_period' })
  pricePerPeriod: number;

  @ApiProperty({
    example: 'daily',
    description: 'Rental period type',
    enum: RentalPeriod,
  })
  @Column({
    type: 'varchar',
    enum: RentalPeriod,
    name: 'rental_period',
  })
  rentalPeriod: RentalPeriod;

  @ApiProperty({ example: 'Available for rent', description: 'Description' })
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ApiProperty({ example: 'New York', description: 'Pickup location' })
  @Column({ type: 'varchar', name: 'pickup_location' })
  pickupLocation: string;

  @ApiProperty({ example: 40.7128, description: 'Pickup latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8, name: 'pickup_lat', nullable: true })
  pickupLat: number | null;

  @ApiProperty({ example: -74.006, description: 'Pickup longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8, name: 'pickup_lng', nullable: true })
  pickupLng: number | null;

  @ApiProperty({
    example: 'available',
    description: 'Rental status',
    enum: RentalStatus,
  })
  @Column({
    type: 'varchar',
    enum: RentalStatus,
    default: RentalStatus.AVAILABLE,
  })
  status: RentalStatus;

  @ApiProperty({ description: 'Rental listing creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Rental listing last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => RentalBooking, (booking) => booking.rental)
  bookings: RentalBooking[];
}
