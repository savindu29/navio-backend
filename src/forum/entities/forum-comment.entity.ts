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
import { ForumPost } from './forum-post.entity';

@Entity('forum_comments')
@Index(['postId'])
@Index(['authorId'])
@Index(['parentId'])
@Index(['createdAt'])
export class ForumComment {
  @ApiProperty({ example: '1', description: 'Comment ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'post_id' })
  postId: string;

  @ManyToOne(() => ForumPost, (post) => post.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: ForumPost;

  @Column({ name: 'author_id' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'parent_id', nullable: true })
  parentId: string | null;

  @ManyToOne(() => ForumComment, (comment) => comment.replies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_id' })
  parent: ForumComment | null;

  @ApiProperty({ example: 'Great post! I agree...', description: 'Comment content' })
  @Column({ type: 'text' })
  content: string;

  @ApiProperty({ example: 0, description: 'Number of likes' })
  @Column({ type: 'int', default: 0, name: 'likes_count' })
  likesCount: number;

  @ApiProperty({ description: 'Comment creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Comment last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ForumComment, (comment) => comment.parent)
  replies: ForumComment[];
}
