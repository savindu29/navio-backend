import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Ride } from '../../rides/entities/ride.entity';

@Entity('location_tracks')
@Index(['rideId'])
@Index(['userId'])
@Index(['timestamp'])
export class LocationTrack {
  @ApiProperty({ example: '1', description: 'Location track ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'ride_id' })
  rideId: string;

  @ManyToOne(() => Ride, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ride_id' })
  ride: Ride;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ example: 40.7128, description: 'Latitude' })
  @Column({ type: 'decimal', precision: 10, scale: 8 })
  latitude: number;

  @ApiProperty({ example: -74.006, description: 'Longitude' })
  @Column({ type: 'decimal', precision: 11, scale: 8 })
  longitude: number;

  @ApiProperty({ example: 60.5, description: 'Speed in km/h', required: false })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  speed: number | null;

  @ApiProperty({ example: 90.5, description: 'Bearing/heading in degrees', required: false })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  bearing: number | null;

  @ApiProperty({ example: 10.5, description: 'Accuracy in meters', required: false })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  accuracy: number | null;

  @ApiProperty({ description: 'Location timestamp' })
  @CreateDateColumn({ name: 'timestamp' })
  timestamp: Date;
}
