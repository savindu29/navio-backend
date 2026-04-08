import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsEnum,
  IsOptional,
  IsUUID,
  Min,
  Max,
} from 'class-validator';
import { ReviewType } from '../entities/review.entity';

export class CreateReviewDto {
  @ApiProperty({ example: 'user-id', description: 'User being reviewed' })
  @IsUUID()
  revieweeId: string;

  @ApiProperty({
    example: 'passenger_to_driver',
    description: 'Type of review',
    enum: ReviewType,
  })
  @IsEnum(ReviewType)
  reviewType: ReviewType;

  @ApiProperty({ example: 5, description: 'Rating (1-5)', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Great ride!', description: 'Review comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiProperty({ example: 'ride-id', description: 'Related entity ID (ride, booking, etc.)', required: false })
  @IsOptional()
  @IsUUID()
  relatedEntityId?: string;
}
