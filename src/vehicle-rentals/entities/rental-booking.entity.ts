import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { VehicleRental } from './vehicle-rental.entity';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('rental_bookings')
@Index(['rentalId'])
@Index(['renterId'])
@Index(['status'])
export class RentalBooking {
  @ApiProperty({ example: '1', description: 'Booking ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rental_id' })
  rentalId: string;

  @ManyToOne(() => VehicleRental, (rental) => rental.bookings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rental_id' })
  rental: VehicleRental;

  @Column({ name: 'renter_id' })
  renterId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'renter_id' })
  renter: User;

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Start date and time' })
  @Column({ type: 'timestamp', name: 'start_date' })
  startDate: Date;

  @ApiProperty({ example: '2024-12-26T10:00:00Z', description: 'End date and time' })
  @Column({ type: 'timestamp', name: 'end_date' })
  endDate: Date;

  @ApiProperty({ example: 1, description: 'Number of periods' })
  @Column({ type: 'int', name: 'number_of_periods' })
  numberOfPeriods: number;

  @ApiProperty({ example: 150.0, description: 'Total price' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'total_price' })
  totalPrice: number;

  @ApiProperty({
    example: 'confirmed',
    description: 'Booking status',
    enum: BookingStatus,
  })
  @Column({
    type: 'varchar',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @ApiProperty({ description: 'Booking creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Booking last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
