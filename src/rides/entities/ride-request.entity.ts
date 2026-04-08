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
import { Ride } from './ride.entity';

export enum RequestStatus {
  PENDING = 'pending',
  NEGOTIATING = 'negotiating',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

@Entity('ride_requests')
@Index(['rideId'])
@Index(['passengerId'])
@Index(['status'])
export class RideRequest {
  @ApiProperty({ example: '1', description: 'Ride request ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'ride_id' })
  rideId: string;

  @ManyToOne(() => Ride, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ride_id' })
  ride: Ride;

  @Column({ name: 'passenger_id' })
  passengerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'passenger_id' })
  passenger: User;

  @ApiProperty({ example: 1, description: 'Number of seats requested' })
  @Column({ type: 'int', name: 'seats_requested' })
  seatsRequested: number;

  @ApiProperty({
    example: 20.0,
    description: 'Passenger offer price (can be different from ride price)',
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'offer_price' })
  offerPrice: number;

  @ApiProperty({
    example: 'Can you pick me up at the mall instead?',
    description: 'Route change request or additional notes',
    required: false,
  })
  @Column({ type: 'text', nullable: true, name: 'route_change_request' })
  routeChangeRequest: string | null;

  @ApiProperty({
    example: 40.7589,
    description: 'Alternative pickup latitude (if route change)',
    required: false,
  })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 8,
    nullable: true,
    name: 'alternative_pickup_latitude',
  })
  alternativePickupLatitude: number | null;

  @ApiProperty({
    example: -73.985,
    description: 'Alternative pickup longitude (if route change)',
    required: false,
  })
  @Column({
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: true,
    name: 'alternative_pickup_longitude',
  })
  alternativePickupLongitude: number | null;

  @ApiProperty({
    example: 'pending',
    description: 'Request status',
    enum: RequestStatus,
  })
  @Column({
    type: 'varchar',
    enum: RequestStatus,
    default: RequestStatus.PENDING,
  })
  status: RequestStatus;

  @ApiProperty({
    example: '2026-01-25T09:00:00Z',
    description: 'Request creation date',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    example: '2026-01-25T09:30:00Z',
    description: 'Request last update date',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
