import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { ForumCategory } from './entities/forum-category.entity';
import { ForumPost, PostStatus } from './entities/forum-post.entity';
import { ForumComment } from './entities/forum-comment.entity';
import { ForumLike, LikeType } from './entities/forum-like.entity';
import { CreateForumPostDto } from './dto/create-forum-post.dto';
import { CreateForumCommentDto } from './dto/create-forum-comment.dto';
import { CreateForumCategoryDto } from './dto/create-forum-category.dto';

@Injectable()
export class ForumService {
  constructor(
    @InjectRepository(ForumCategory)
    private readonly categoryRepository: Repository<ForumCategory>,
    @InjectRepository(ForumPost)
    private readonly postRepository: Repository<ForumPost>,
    @InjectRepository(ForumComment)
    private readonly commentRepository: Repository<ForumComment>,
    @InjectRepository(ForumLike)
    private readonly likeRepository: Repository<ForumLike>,
  ) {}

  // Categories
  async createCategory(createDto: CreateForumCategoryDto): Promise<ForumCategory> {
    const category = this.categoryRepository.create(createDto);
    return this.categoryRepository.save(category);
  }

  async findAllCategories(): Promise<ForumCategory[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      order: { order: 'ASC', createdAt: 'ASC' },
    });
  }

  async findCategoryById(id: string): Promise<ForumCategory> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['posts'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // Posts
  async createPost(authorId: string, createDto: CreateForumPostDto): Promise<ForumPost> {
    // Verify category exists
    const category = await this.categoryRepository.findOne({
      where: { id: createDto.categoryId, isActive: true },
    });

    if (!category) {
      throw new NotFoundException('Category not found or inactive');
    }

    const post = this.postRepository.create({
      ...createDto,
      authorId,
      status: PostStatus.ACTIVE,
    });

    return this.postRepository.save(post);
  }

  async findAllPosts(categoryId?: string, status?: PostStatus): Promise<ForumPost[]> {
    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;

    return this.postRepository.find({
      where,
      relations: ['author', 'category'],
      order: { createdAt: 'DESC' },
    });
  }

  async findPostById(id: string, incrementViews = false): Promise<ForumPost> {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['author', 'category', 'comments', 'comments.author', 'comments.replies', 'comments.replies.author'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (incrementViews) {
      post.views += 1;
      await this.postRepository.save(post);
    }

    return post;
  }

  async updatePost(id: string, authorId: string, updateDto: Partial<CreateForumPostDto>): Promise<ForumPost> {
    const post = await this.postRepository.findOne({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== authorId) {
      throw new ForbiddenException('You can only update your own posts');
    }

    Object.assign(post, updateDto);
    return this.postRepository.save(post);
  }

  async deletePost(id: string, authorId: string): Promise<void> {
    const post = await this.postRepository.findOne({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== authorId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.postRepository.remove(post);
  }

  // Comments
  async createComment(authorId: string, createDto: CreateForumCommentDto): Promise<ForumComment> {
    // Verify post exists
    const post = await this.postRepository.findOne({
      where: { id: createDto.postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // If parent comment, verify it exists
    if (createDto.parentId) {
      const parent = await this.commentRepository.findOne({
        where: { id: createDto.parentId, postId: createDto.postId },
      });

      if (!parent) {
        throw new NotFoundException('Parent comment not found');
      }
    }

    const comment = this.commentRepository.create({
      ...createDto,
      authorId,
    });

    const savedComment = await this.commentRepository.save(comment);

    // Update post comments count
    post.commentsCount += 1;
    await this.postRepository.save(post);

    return savedComment;
  }

  async findCommentsByPost(postId: string): Promise<ForumComment[]> {
    return this.commentRepository.find({
      where: { postId, parentId: IsNull() }, // Only top-level comments
      relations: ['author', 'replies', 'replies.author'],
      order: { createdAt: 'ASC' },
    });
  }

  async updateComment(id: string, authorId: string, content: string): Promise<ForumComment> {
    const comment = await this.commentRepository.findOne({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== authorId) {
      throw new ForbiddenException('You can only update your own comments');
    }

    comment.content = content;
    return this.commentRepository.save(comment);
  }

  async deleteComment(id: string, authorId: string): Promise<void> {
    const comment = await this.commentRepository.findOne({
      where: { id },
      relations: ['post'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== authorId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentRepository.remove(comment);

    // Update post comments count
    if (comment.post) {
      comment.post.commentsCount = Math.max(0, comment.post.commentsCount - 1);
      await this.postRepository.save(comment.post);
    }
  }

  // Likes
  async toggleLike(userId: string, postId?: string, commentId?: string): Promise<{ liked: boolean; count: number }> {
    if (!postId && !commentId) {
      throw new BadRequestException('Either postId or commentId must be provided');
    }

    if (postId && commentId) {
      throw new BadRequestException('Cannot like both post and comment at once');
    }

    const type = postId ? LikeType.POST : LikeType.COMMENT;
    const targetId = postId || commentId!;

    // Check if already liked
    const whereCondition: any = { userId };
    if (postId) {
      whereCondition.postId = postId;
      whereCondition.commentId = IsNull();
    } else {
      whereCondition.commentId = commentId;
      whereCondition.postId = IsNull();
    }

    const existingLike = await this.likeRepository.findOne({
      where: whereCondition,
    });

    if (existingLike) {
      // Unlike
      await this.likeRepository.remove(existingLike);

      // Update count
      if (postId) {
        const post = await this.postRepository.findOne({ where: { id: postId } });
        if (post) {
          post.likesCount = Math.max(0, post.likesCount - 1);
          await this.postRepository.save(post);
        }
        return { liked: false, count: post?.likesCount || 0 };
      } else {
        const comment = await this.commentRepository.findOne({ where: { id: commentId } });
        if (comment) {
          comment.likesCount = Math.max(0, comment.likesCount - 1);
          await this.commentRepository.save(comment);
        }
        return { liked: false, count: comment?.likesCount || 0 };
      }
    } else {
      // Like
      const likeData: any = {
        userId,
        type,
      };
      if (postId) {
        likeData.postId = postId;
        likeData.commentId = null;
      } else {
        likeData.commentId = commentId;
        likeData.postId = null;
      }
      const like = this.likeRepository.create(likeData);

      await this.likeRepository.save(like);

      // Update count
      if (postId) {
        const post = await this.postRepository.findOne({ where: { id: postId } });
        if (post) {
          post.likesCount += 1;
          await this.postRepository.save(post);
        }
        return { liked: true, count: post?.likesCount || 0 };
      } else {
        const comment = await this.commentRepository.findOne({ where: { id: commentId } });
        if (comment) {
          comment.likesCount += 1;
          await this.commentRepository.save(comment);
        }
        return { liked: true, count: comment?.likesCount || 0 };
      }
    }
  }

  async checkLikeStatus(userId: string, postId?: string, commentId?: string): Promise<boolean> {
    const whereCondition: any = { userId };
    if (postId) {
      whereCondition.postId = postId;
      whereCondition.commentId = IsNull();
    } else if (commentId) {
      whereCondition.commentId = commentId;
      whereCondition.postId = IsNull();
    }

    const like = await this.likeRepository.findOne({
      where: whereCondition,
    });

    return !!like;
  }
}
