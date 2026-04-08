import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ForumService } from './forum.service';
import { CreateForumPostDto } from './dto/create-forum-post.dto';
import { CreateForumCommentDto } from './dto/create-forum-comment.dto';
import { CreateForumCategoryDto } from './dto/create-forum-category.dto';
import { PostStatus } from './entities/forum-post.entity';

@ApiTags('forum')
@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  // Categories
  @Get('categories')
  @ApiOperation({ summary: 'Get all forum categories' })
  @ApiResponse({ status: 200, description: 'List of categories' })
  findAllCategories() {
    return this.forumService.findAllCategories();
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Get category by ID' })
  @ApiResponse({ status: 200, description: 'Category details' })
  findCategoryById(@Param('id') id: string) {
    return this.forumService.findCategoryById(id);
  }

  // Posts
  @Post('posts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a forum post' })
  @ApiResponse({ status: 201, description: 'Post created successfully' })
  createPost(@Request() req, @Body() createDto: CreateForumPostDto) {
    return this.forumService.createPost(req.user.id, createDto);
  }

  @Get('posts')
  @ApiOperation({ summary: 'Get all forum posts' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: PostStatus })
  @ApiResponse({ status: 200, description: 'List of posts' })
  findAllPosts(
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: PostStatus,
  ) {
    return this.forumService.findAllPosts(categoryId, status);
  }

  @Get('posts/:id')
  @ApiOperation({ summary: 'Get post by ID (increments view count)' })
  @ApiResponse({ status: 200, description: 'Post details' })
  findPostById(@Param('id') id: string) {
    return this.forumService.findPostById(id, true);
  }

  @Patch('posts/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a forum post' })
  @ApiResponse({ status: 200, description: 'Post updated' })
  updatePost(@Request() req, @Param('id') id: string, @Body() updateDto: Partial<CreateForumPostDto>) {
    return this.forumService.updatePost(id, req.user.id, updateDto);
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a forum post' })
  @ApiResponse({ status: 200, description: 'Post deleted' })
  deletePost(@Request() req, @Param('id') id: string) {
    return this.forumService.deletePost(id, req.user.id);
  }

  // Comments
  @Post('comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a comment (or reply)' })
  @ApiResponse({ status: 201, description: 'Comment created successfully' })
  createComment(@Request() req, @Body() createDto: CreateForumCommentDto) {
    return this.forumService.createComment(req.user.id, createDto);
  }

  @Get('posts/:postId/comments')
  @ApiOperation({ summary: 'Get all comments for a post' })
  @ApiResponse({ status: 200, description: 'List of comments' })
  findCommentsByPost(@Param('postId') postId: string) {
    return this.forumService.findCommentsByPost(postId);
  }

  @Patch('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a comment' })
  @ApiResponse({ status: 200, description: 'Comment updated' })
  updateComment(@Request() req, @Param('id') id: string, @Body('content') content: string) {
    return this.forumService.updateComment(id, req.user.id, content);
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  deleteComment(@Request() req, @Param('id') id: string) {
    return this.forumService.deleteComment(id, req.user.id);
  }

  // Likes
  @Post('likes')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle like on a post or comment' })
  @ApiResponse({ status: 200, description: 'Like toggled' })
  toggleLike(
    @Request() req,
    @Body('postId') postId?: string,
    @Body('commentId') commentId?: string,
  ) {
    return this.forumService.toggleLike(req.user.id, postId, commentId);
  }

  @Get('likes/check')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if user liked a post or comment' })
  @ApiResponse({ status: 200, description: 'Like status' })
  checkLikeStatus(
    @Request() req,
    @Query('postId') postId?: string,
    @Query('commentId') commentId?: string,
  ) {
    return this.forumService.checkLikeStatus(req.user.id, postId, commentId);
  }
}
