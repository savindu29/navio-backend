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
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewType } from './entities/review.entity';

@ApiTags('reviews')
@Controller('reviews')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a review' })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  create(@Request() req, @Body() createDto: CreateReviewDto) {
    return this.reviewsService.create(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews' })
  @ApiQuery({ name: 'revieweeId', required: false })
  @ApiQuery({ name: 'reviewType', required: false, enum: ReviewType })
  @ApiResponse({ status: 200, description: 'List of reviews' })
  findAll(@Query('revieweeId') revieweeId?: string, @Query('reviewType') reviewType?: ReviewType) {
    return this.reviewsService.findAll(revieweeId, reviewType);
  }

  @Get('my-reviews')
  @ApiOperation({ summary: 'Get my reviews (received and given)' })
  @ApiResponse({ status: 200, description: 'My reviews' })
  findMyReviews(@Request() req) {
    return this.reviewsService.findUserReviews(req.user.id);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get reviews for a specific user' })
  @ApiResponse({ status: 200, description: 'User reviews' })
  findUserReviews(@Param('userId') userId: string) {
    return this.reviewsService.findUserReviews(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a review by ID' })
  @ApiResponse({ status: 200, description: 'Review details' })
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a review' })
  @ApiResponse({ status: 200, description: 'Review updated' })
  update(@Request() req, @Param('id') id: string, @Body('comment') comment?: string) {
    return this.reviewsService.update(id, req.user.id, comment);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review' })
  @ApiResponse({ status: 200, description: 'Review deleted' })
  remove(@Request() req, @Param('id') id: string) {
    return this.reviewsService.remove(id, req.user.id);
  }
}
