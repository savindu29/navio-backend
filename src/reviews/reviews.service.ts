import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review, ReviewType } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async create(reviewerId: string, createDto: CreateReviewDto): Promise<Review> {
    if (reviewerId === createDto.revieweeId) {
      throw new BadRequestException('You cannot review yourself');
    }

    // Check if review already exists for this combination
    const whereCondition: any = {
      reviewerId,
      revieweeId: createDto.revieweeId,
      reviewType: createDto.reviewType,
    };
    if (createDto.relatedEntityId) {
      whereCondition.relatedEntityId = createDto.relatedEntityId;
    } else {
      whereCondition.relatedEntityId = null;
    }

    const existingReview = await this.reviewRepository.findOne({
      where: whereCondition,
    });

    if (existingReview) {
      throw new BadRequestException('You have already reviewed this user for this entity');
    }

    const review = this.reviewRepository.create({
      ...createDto,
      reviewerId,
    });

    return this.reviewRepository.save(review);
  }

  async findAll(revieweeId?: string, reviewType?: ReviewType): Promise<Review[]> {
    const where: any = {};
    if (revieweeId) where.revieweeId = revieweeId;
    if (reviewType) where.reviewType = reviewType;

    return this.reviewRepository.find({
      where,
      relations: ['reviewer', 'reviewee'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['reviewer', 'reviewee'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async findUserReviews(userId: string): Promise<{
    received: Review[];
    given: Review[];
    averageRating: number;
    totalReviews: number;
  }> {
    const received = await this.reviewRepository.find({
      where: { revieweeId: userId },
      relations: ['reviewer'],
      order: { createdAt: 'DESC' },
    });

    const given = await this.reviewRepository.find({
      where: { reviewerId: userId },
      relations: ['reviewee'],
      order: { createdAt: 'DESC' },
    });

    const totalReviews = received.length;
    const averageRating =
      totalReviews > 0
        ? received.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    return {
      received,
      given,
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      totalReviews,
    };
  }

  async update(id: string, reviewerId: string, comment?: string): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.reviewerId !== reviewerId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    if (comment !== undefined) {
      review.comment = comment;
    }

    return this.reviewRepository.save(review);
  }

  async remove(id: string, reviewerId: string): Promise<void> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.reviewerId !== reviewerId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.reviewRepository.remove(review);
  }
}
