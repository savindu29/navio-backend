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
import { RideRequest } from './ride-request.entity';

export enum RideStatus {
  SCHEDULED = 'scheduled',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('rides')
@Index(['driverId'])
@Index(['status'])
@Index(['departureTime'])
export class Ride {
  @ApiProperty({ example: '1', description: 'Ride ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'driver_id' })
  driverId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'driver_id' })
  driver: User;

  @Column({ name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @ApiProperty({ example: 'New York', description: 'Start location name' })
  @Column({ type: 'varchar', name: 'start_location' })
  startLocation: string;

  @ApiProperty({ example: 40.7128, description: 'Start latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8, name: 'start_latitude' })
  startLatitude: number;

  @ApiProperty({ example: -74.006, description: 'Start longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8, name: 'start_longitude' })
  startLongitude: number;

  @ApiProperty({ example: 'Boston', description: 'End location name' })
  @Column({ type: 'varchar', name: 'end_location' })
  endLocation: string;

  @ApiProperty({ example: 42.3601, description: 'End latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8, name: 'end_latitude' })
  endLatitude: number;

  @ApiProperty({ example: -71.0589, description: 'End longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8, name: 'end_longitude' })
  endLongitude: number;

  @ApiProperty({
    example: '[[-74.006, 40.7128], [-73.985, 40.7589], [-71.0589, 42.3601]]',
    description: 'Route coordinates as JSON array',
  })
  @Column({ type: 'text', nullable: true, name: 'route_coordinates' })
  routeCoordinates: string | null;

  @ApiProperty({ example: 3, description: 'Number of available seats' })
  @Column({ type: 'int', name: 'available_seats' })
  availableSeats: number;

  @ApiProperty({ example: 25.5, description: 'Price per seat' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'price_per_seat' })
  pricePerSeat: number;

  @ApiProperty({
    example: '2026-01-25T10:00:00Z',
    description: 'Departure date and time',
  })
  @Column({ type: 'timestamp', name: 'departure_time' })
  departureTime: Date;

  @ApiProperty({
    example: 'scheduled',
    description: 'Ride status',
    enum: RideStatus,
  })
  @Column({
    type: 'varchar',
    enum: RideStatus,
    default: RideStatus.SCHEDULED,
  })
  status: RideStatus;

  @ApiProperty({
    example: 'Pickup at main entrance',
    description: 'Additional notes or instructions',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @OneToMany(() => RideRequest, (rideRequest) => rideRequest.ride)
  rideRequests: RideRequest[];

  @ApiProperty({ description: 'Ride creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Ride last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
