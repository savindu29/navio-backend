import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ForumPost } from './forum-post.entity';

@Entity('forum_categories')
@Index(['slug'])
export class ForumCategory {
  @ApiProperty({ example: '1', description: 'Category ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'General Discussion', description: 'Category name' })
  @Column({ type: 'varchar', unique: true })
  name: string;

  @ApiProperty({ example: 'general-discussion', description: 'Category slug' })
  @Column({ type: 'varchar', unique: true })
  slug: string;

  @ApiProperty({ example: 'Discuss anything related to ride-sharing', description: 'Category description' })
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ApiProperty({ example: '#FF5733', description: 'Category color' })
  @Column({ type: 'varchar', nullable: true })
  color: string | null;

  @ApiProperty({ example: 'icon-name', description: 'Category icon' })
  @Column({ type: 'varchar', nullable: true })
  icon: string | null;

  @ApiProperty({ example: 0, description: 'Display order' })
  @Column({ type: 'int', default: 0 })
  order: number;

  @ApiProperty({ example: true, description: 'Whether category is active' })
  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @ApiProperty({ description: 'Category creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Category last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ForumPost, (post) => post.category)
  posts: ForumPost[];
}
