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
import { Ride } from '../../rides/entities/ride.entity';

@Entity('trust_ratings')
@Index(['ratedUserId'])
@Index(['raterId'])
@Index(['rideId'])
@Unique(['raterId', 'rideId'])
export class TrustRating {
  @ApiProperty({ example: '1', description: 'Trust rating ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rated_user_id' })
  ratedUserId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rated_user_id' })
  ratedUser: User;

  @Column({ name: 'rater_id' })
  raterId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rater_id' })
  rater: User;

  @Column({ name: 'ride_id' })
  rideId: string;

  @ManyToOne(() => Ride, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ride_id' })
  ride: Ride;

  @ApiProperty({ example: 5, description: 'Trust rating (1-5)', minimum: 1, maximum: 5 })
  @Column({ type: 'int' })
  rating: number;

  @ApiProperty({ example: 'Very trustworthy driver', description: 'Rating comment', required: false })
  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @ApiProperty({ description: 'Rating creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Rating last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
