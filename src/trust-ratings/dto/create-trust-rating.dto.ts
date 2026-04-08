import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsUUID,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateTrustRatingDto {
  @ApiProperty({ example: 'ride-id', description: 'Ride ID' })
  @IsUUID()
  rideId: string;

  @ApiProperty({ example: 5, description: 'Trust rating (1-5)', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Very trustworthy driver', description: 'Rating comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
