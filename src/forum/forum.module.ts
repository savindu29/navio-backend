import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ForumCategory } from './entities/forum-category.entity';
import { ForumPost } from './entities/forum-post.entity';
import { ForumComment } from './entities/forum-comment.entity';
import { ForumLike } from './entities/forum-like.entity';
import { ForumService } from './forum.service';
import { ForumController } from './forum.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ForumCategory,
      ForumPost,
      ForumComment,
      ForumLike,
    ]),
  ],
  controllers: [ForumController],
  providers: [ForumService],
  exports: [ForumService],
})
export class ForumModule {}
