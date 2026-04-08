import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  Min,
  Max,
  MinLength,
  MaxLength,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CoordinateDto {
  @IsNumber()
  longitude: number;

  @IsNumber()
  latitude: number;
}

export class CreateRideDto {
  @ApiProperty({ example: 'vehicle-uuid', description: 'Vehicle ID' })
  @IsString()
  vehicleId: string;

  @ApiProperty({ example: 'New York', description: 'Start location name' })
  @IsString()
  @MinLength(2, { message: 'Start location is required' })
  @MaxLength(200, { message: 'Start location must not exceed 200 characters' })
  startLocation: string;

  @ApiProperty({ example: 40.7128, description: 'Start latitude' })
  @IsNumber()
  @Min(-90, { message: 'Latitude must be between -90 and 90' })
  @Max(90, { message: 'Latitude must be between -90 and 90' })
  startLatitude: number;

  @ApiProperty({ example: -74.006, description: 'Start longitude' })
  @IsNumber()
  @Min(-180, { message: 'Longitude must be between -180 and 180' })
  @Max(180, { message: 'Longitude must be between -180 and 180' })
  startLongitude: number;

  @ApiProperty({ example: 'Boston', description: 'End location name' })
  @IsString()
  @MinLength(2, { message: 'End location is required' })
  @MaxLength(200, { message: 'End location must not exceed 200 characters' })
  endLocation: string;

  @ApiProperty({ example: 42.3601, description: 'End latitude' })
  @IsNumber()
  @Min(-90, { message: 'Latitude must be between -90 and 90' })
  @Max(90, { message: 'Latitude must be between -90 and 90' })
  endLatitude: number;

  @ApiProperty({ example: -71.0589, description: 'End longitude' })
  @IsNumber()
  @Min(-180, { message: 'Longitude must be between -180 and 180' })
  @Max(180, { message: 'Longitude must be between -180 and 180' })
  endLongitude: number;

  @ApiProperty({
    example: [[-74.006, 40.7128], [-73.985, 40.7589], [-71.0589, 42.3601]],
    description: 'Route coordinates as array of [longitude, latitude]',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Array)
  routeCoordinates?: number[][];

  @ApiProperty({ example: 3, description: 'Number of available seats', minimum: 1 })
  @IsInt()
  @Min(1, { message: 'At least 1 seat must be available' })
  availableSeats: number;

  @ApiProperty({ example: 25.5, description: 'Price per seat', minimum: 0 })
  @IsNumber()
  @Min(0, { message: 'Price must be positive' })
  pricePerSeat: number;

  @ApiProperty({
    example: '2026-01-25T10:00:00Z',
    description: 'Departure date and time (ISO 8601)',
  })
  @IsDateString({}, { message: 'Invalid departure time format' })
  departureTime: string;

  @ApiProperty({
    example: 'Pickup at main entrance',
    description: 'Additional notes or instructions',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Notes must not exceed 500 characters' })
  notes?: string;
}
