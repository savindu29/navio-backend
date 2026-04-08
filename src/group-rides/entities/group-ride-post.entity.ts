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
import { GroupRideParticipant } from './group-ride-participant.entity';

export enum GroupRideStatus {
  OPEN = 'open',
  FULL = 'full',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('group_ride_posts')
@Index(['organizerId'])
@Index(['status'])
@Index(['departureDate'])
export class GroupRidePost {
  @ApiProperty({ example: '1', description: 'Group ride post ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organizer_id' })
  organizerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organizer_id' })
  organizer: User;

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

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Departure date and time' })
  @Column({ type: 'timestamp', name: 'departure_date' })
  departureDate: Date;

  @ApiProperty({ example: 3, description: 'Number of people needed' })
  @Column({ type: 'int', name: 'people_needed' })
  peopleNeeded: number;

  @ApiProperty({ example: 2, description: 'Current number of people joined' })
  @Column({ type: 'int', default: 1, name: 'people_joined' })
  peopleJoined: number;

  @ApiProperty({ example: 150.0, description: 'Estimated total cost' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'estimated_cost' })
  estimatedCost: number;

  @ApiProperty({ example: 'Looking for people to share ride cost', description: 'Description' })
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ApiProperty({
    example: 'open',
    description: 'Post status',
    enum: GroupRideStatus,
  })
  @Column({
    type: 'varchar',
    enum: GroupRideStatus,
    default: GroupRideStatus.OPEN,
  })
  status: GroupRideStatus;

  @Column({ type: 'uuid', nullable: true, name: 'hired_vehicle_id' })
  hiredVehicleId: string | null;

  @ApiProperty({ description: 'Post creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Post last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => GroupRideParticipant, (participant) => participant.groupRidePost)
  participants: GroupRideParticipant[];
}
