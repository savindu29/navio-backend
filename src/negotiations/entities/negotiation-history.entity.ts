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

export enum NegotiationType {
  RIDE_REQUEST = 'ride_request',
  DRIVER_REQUEST = 'driver_request',
}

export enum NegotiationAction {
  INITIAL_OFFER = 'initial_offer',
  COUNTER_OFFER = 'counter_offer',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

@Entity('negotiation_history')
@Index(['requestId', 'requestType'])
@Index(['userId'])
@Index(['createdAt'])
export class NegotiationHistory {
  @ApiProperty({ example: '1', description: 'Negotiation history ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'request_id' })
  requestId: string;

  @ApiProperty({
    example: 'ride_request',
    description: 'Type of request',
    enum: NegotiationType,
  })
  @Column({
    type: 'varchar',
    enum: NegotiationType,
    name: 'request_type',
  })
  requestType: NegotiationType;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({
    example: 'counter_offer',
    description: 'Action taken',
    enum: NegotiationAction,
  })
  @Column({
    type: 'varchar',
    enum: NegotiationAction,
  })
  action: NegotiationAction;

  @ApiProperty({ example: 25.0, description: 'Price offered', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price: number | null;

  @ApiProperty({ example: 'Can you pick me up at the mall?', description: 'Route change request', required: false })
  @Column({ type: 'text', nullable: true, name: 'route_change' })
  routeChange: string | null;

  @ApiProperty({ example: 40.7589, description: 'Alternative pickup latitude', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true, name: 'alt_pickup_lat' })
  altPickupLat: number | null;

  @ApiProperty({ example: -73.985, description: 'Alternative pickup longitude', required: false })
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true, name: 'alt_pickup_lng' })
  altPickupLng: number | null;

  @ApiProperty({ example: 'I can do $23 per seat', description: 'Message/note', required: false })
  @Column({ type: 'text', nullable: true })
  message: string | null;

  @ApiProperty({ description: 'Negotiation entry creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
