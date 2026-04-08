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

export enum ReviewType {
  DRIVER_TO_PASSENGER = 'driver_to_passenger',
  PASSENGER_TO_DRIVER = 'passenger_to_driver',
  RENTER_TO_OWNER = 'renter_to_owner',
  OWNER_TO_RENTER = 'owner_to_renter',
  ORGANIZER_TO_PARTICIPANT = 'organizer_to_participant',
  PARTICIPANT_TO_ORGANIZER = 'participant_to_organizer',
}

@Entity('reviews')
@Index(['reviewerId'])
@Index(['revieweeId'])
@Index(['reviewType'])
@Unique(['reviewerId', 'revieweeId', 'reviewType', 'relatedEntityId'])
export class Review {
  @ApiProperty({ example: '1', description: 'Review ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'reviewer_id' })
  reviewerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @Column({ name: 'reviewee_id' })
  revieweeId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reviewee_id' })
  reviewee: User;

  @ApiProperty({
    example: 'passenger_to_driver',
    description: 'Type of review',
    enum: ReviewType,
  })
  @Column({
    type: 'varchar',
    enum: ReviewType,
    name: 'review_type',
  })
  reviewType: ReviewType;

  @ApiProperty({ example: 5, description: 'Rating (1-5)', minimum: 1, maximum: 5 })
  @Column({ type: 'int' })
  rating: number;

  @ApiProperty({ example: 'Great ride!', description: 'Review comment' })
  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @ApiProperty({ example: 'ride-id', description: 'Related entity ID (ride, booking, etc.)' })
  @Column({ type: 'uuid', nullable: true, name: 'related_entity_id' })
  relatedEntityId: string | null;

  @ApiProperty({ description: 'Review creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Review last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
