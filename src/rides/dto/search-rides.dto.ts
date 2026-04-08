import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  Min,
  Max,
  IsDateString,
} from 'class-validator';

export class SearchRidesDto {
  @ApiProperty({ example: 40.7128, description: 'Start latitude' })
  @IsNumber()
  @Min(-90)
  @Max(90)
  startLatitude: number;

  @ApiProperty({ example: -74.006, description: 'Start longitude' })
  @IsNumber()
  @Min(-180)
  @Max(180)
  startLongitude: number;

  @ApiProperty({ example: 42.3601, description: 'End latitude' })
  @IsNumber()
  @Min(-90)
  @Max(90)
  endLatitude: number;

  @ApiProperty({ example: -71.0589, description: 'End longitude' })
  @IsNumber()
  @Min(-180)
  @Max(180)
  endLongitude: number;

  @ApiProperty({
    example: '2026-01-25',
    description: 'Preferred departure date (optional)',
    required: false,
  })
  @IsOptional()
  @IsDateString({}, { message: 'Invalid date format' })
  departureDate?: string;

  @ApiProperty({
    example: 50,
    description: 'Maximum price per seat (optional)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiProperty({
    example: 1,
    description: 'Number of seats needed (optional)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  seatsNeeded?: number;
}
