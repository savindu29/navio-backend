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
import { ForumPost } from './forum-post.entity';
import { ForumComment } from './forum-comment.entity';

export enum LikeType {
  POST = 'post',
  COMMENT = 'comment',
}

@Entity('forum_likes')
  @Index(['userId'])
  @Index(['postId'])
  @Index(['commentId'])
export class ForumLike {
  @ApiProperty({ example: '1', description: 'Like ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'post_id', nullable: true })
  postId: string | null;

  @ManyToOne(() => ForumPost, (post) => post.likes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: ForumPost | null;

  @Column({ name: 'comment_id', nullable: true })
  commentId: string | null;

  @ManyToOne(() => ForumComment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'comment_id' })
  comment: ForumComment | null;

  @ApiProperty({
    example: 'post',
    description: 'Type of like',
    enum: LikeType,
  })
  @Column({
    type: 'varchar',
    enum: LikeType,
  })
  type: LikeType;

  @ApiProperty({ description: 'Like creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
