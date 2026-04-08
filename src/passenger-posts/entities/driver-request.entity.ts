import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { PassengerPost } from './passenger-post.entity';
import { Ride } from '../../rides/entities/ride.entity';

export enum DriverRequestStatus {
  PENDING = 'pending',
  NEGOTIATING = 'negotiating',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

@Entity('driver_requests')
@Index(['passengerPostId'])
@Index(['driverId'])
@Index(['status'])
@Unique(['passengerPostId', 'driverId'])
export class DriverRequest {
  @ApiProperty({ example: '1', description: 'Driver request ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'passenger_post_id' })
  passengerPostId: string;

  @ManyToOne(() => PassengerPost, (post) => post.driverRequests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'passenger_post_id' })
  passengerPost: PassengerPost;

  @Column({ name: 'driver_id' })
  driverId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'driver_id' })
  driver: User;

  @Column({ name: 'ride_id' })
  rideId: string;

  @ManyToOne(() => Ride, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ride_id' })
  ride: Ride;

  @ApiProperty({ example: 20.0, description: 'Price per seat offered' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'price_per_seat' })
  pricePerSeat: number;

  @ApiProperty({ example: 'I can pick you up!', description: 'Message to passenger' })
  @Column({ type: 'text', nullable: true })
  message: string | null;

  @ApiProperty({
    example: 'Can you meet me at the mall?',
    description: 'Route change request',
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
    enum: DriverRequestStatus,
  })
  @Column({
    type: 'varchar',
    enum: DriverRequestStatus,
    default: DriverRequestStatus.PENDING,
  })
  status: DriverRequestStatus;

  @ApiProperty({ description: 'Request creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Request last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
