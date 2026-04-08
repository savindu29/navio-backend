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
import { ForumCategory } from './forum-category.entity';
import { ForumComment } from './forum-comment.entity';
import { ForumLike } from './forum-like.entity';

export enum PostStatus {
  ACTIVE = 'active',
  PINNED = 'pinned',
  LOCKED = 'locked',
  ARCHIVED = 'archived',
}

@Entity('forum_posts')
@Index(['categoryId'])
@Index(['authorId'])
@Index(['status'])
@Index(['createdAt'])
export class ForumPost {
  @ApiProperty({ example: '1', description: 'Post ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'category_id' })
  categoryId: string;

  @ManyToOne(() => ForumCategory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: ForumCategory;

  @Column({ name: 'author_id' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @ApiProperty({ example: 'Best routes for weekend trips', description: 'Post title' })
  @Column({ type: 'varchar' })
  title: string;

  @ApiProperty({ example: 'What are the best routes...', description: 'Post content' })
  @Column({ type: 'text' })
  content: string;

  @ApiProperty({
    example: 'active',
    description: 'Post status',
    enum: PostStatus,
  })
  @Column({
    type: 'varchar',
    enum: PostStatus,
    default: PostStatus.ACTIVE,
  })
  status: PostStatus;

  @ApiProperty({ example: 0, description: 'Number of views' })
  @Column({ type: 'int', default: 0 })
  views: number;

  @ApiProperty({ example: 0, description: 'Number of likes' })
  @Column({ type: 'int', default: 0 })
  likesCount: number;

  @ApiProperty({ example: 0, description: 'Number of comments' })
  @Column({ type: 'int', default: 0 })
  commentsCount: number;

  @ApiProperty({ description: 'Post creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Post last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ForumComment, (comment) => comment.post)
  comments: ForumComment[];

  @OneToMany(() => ForumLike, (like) => like.post)
  likes: ForumLike[];
}
