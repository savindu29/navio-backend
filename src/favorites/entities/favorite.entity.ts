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

@Entity('favorites')
@Index(['userId'])
@Index(['favoriteUserId'])
@Unique(['userId', 'favoriteUserId'])
export class Favorite {
  @ApiProperty({ example: '1', description: 'Favorite ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'favorite_user_id' })
  favoriteUserId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'favorite_user_id' })
  favoriteUser: User;

  @ApiProperty({ description: 'Favorite creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
