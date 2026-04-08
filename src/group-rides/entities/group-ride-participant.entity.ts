import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { GroupRidePost } from './group-ride-post.entity';

export enum ParticipantStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

@Entity('group_ride_participants')
@Index(['groupRidePostId'])
@Index(['participantId'])
@Unique(['groupRidePostId', 'participantId'])
export class GroupRideParticipant {
  @ApiProperty({ example: '1', description: 'Participant ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'group_ride_post_id' })
  groupRidePostId: string;

  @ManyToOne(() => GroupRidePost, (post) => post.participants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_ride_post_id' })
  groupRidePost: GroupRidePost;

  @Column({ name: 'participant_id' })
  participantId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'participant_id' })
  participant: User;

  @ApiProperty({
    example: 'approved',
    description: 'Participant status',
    enum: ParticipantStatus,
  })
  @Column({
    type: 'varchar',
    enum: ParticipantStatus,
    default: ParticipantStatus.PENDING,
  })
  status: ParticipantStatus;

  @ApiProperty({ description: 'Join date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
