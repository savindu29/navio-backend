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
import { DriverRequest } from './driver-request.entity';

export enum PassengerPostStatus {
  OPEN = 'open',
  MATCHED = 'matched',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('passenger_posts')
@Index(['passengerId'])
@Index(['status'])
@Index(['departureDate'])
export class PassengerPost {
  @ApiProperty({ example: '1', description: 'Passenger post ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'passenger_id' })
  passengerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'passenger_id' })
  passenger: User;

  @ApiProperty({ example: 'New York', description: 'Origin location name' })
  @Column({ type: 'varchar', name: 'origin_name' })
  originName: string;

  @ApiProperty({ example: 40.7128, description: 'Origin latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8, name: 'origin_lat' })
  originLat: number;

  @ApiProperty({ example: -74.006, description: 'Origin longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8, name: 'origin_lng' })
  originLng: number;

  @ApiProperty({ example: 'Boston', description: 'Destination location name' })
  @Column({ type: 'varchar', name: 'destination_name' })
  destinationName: string;

  @ApiProperty({ example: 42.3601, description: 'Destination latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8, name: 'destination_lat' })
  destinationLat: number;

  @ApiProperty({ example: -71.0589, description: 'Destination longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8, name: 'destination_lng' })
  destinationLng: number;

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Desired departure date and time' })
  @Column({ type: 'timestamp', name: 'departure_date' })
  departureDate: Date;

  @ApiProperty({ example: 1, description: 'Number of seats needed' })
  @Column({ type: 'int', name: 'seats_needed' })
  seatsNeeded: number;

  @ApiProperty({ example: 25.0, description: 'Maximum price willing to pay per seat' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'max_price_per_seat', nullable: true })
  maxPricePerSeat: number | null;

  @ApiProperty({ example: 'Looking for a ride to Boston', description: 'Post description' })
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ApiProperty({
    example: 'open',
    description: 'Post status',
    enum: PassengerPostStatus,
  })
  @Column({
    type: 'varchar',
    enum: PassengerPostStatus,
    default: PassengerPostStatus.OPEN,
  })
  status: PassengerPostStatus;

  @Column({ type: 'uuid', nullable: true, name: 'matched_ride_id' })
  matchedRideId: string | null;

  @ApiProperty({ description: 'Post creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Post last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => DriverRequest, (request) => request.passengerPost)
  driverRequests: DriverRequest[];
}
