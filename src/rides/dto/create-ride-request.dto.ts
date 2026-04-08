import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateRideRequestDto {
  @ApiProperty({ example: 'ride-uuid', description: 'Ride ID' })
  @IsString()
  rideId: string;

  @ApiProperty({ example: 1, description: 'Number of seats requested', minimum: 1 })
  @IsInt()
  @Min(1, { message: 'At least 1 seat must be requested' })
  seatsRequested: number;

  @ApiProperty({
    example: 20.0,
    description: 'Passenger offer price (can be different from ride price)',
    minimum: 0,
  })
  @IsNumber()
  @Min(0, { message: 'Offer price must be positive' })
  offerPrice: number;

  @ApiProperty({
    example: 'Can you pick me up at the mall instead?',
    description: 'Route change request or additional notes',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Route change request must not exceed 500 characters' })
  routeChangeRequest?: string;

  @ApiProperty({
    example: 40.7589,
    description: 'Alternative pickup latitude (if route change)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  alternativePickupLatitude?: number;

  @ApiProperty({
    example: -73.985,
    description: 'Alternative pickup longitude (if route change)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  alternativePickupLongitude?: number;
}
