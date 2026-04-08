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
} from 'class-validator';

export class CreateGroupRidePostDto {
  @ApiProperty({ example: 'New York', description: 'Origin location name' })
  @IsString()
  @MinLength(1)
  originName: string;

  @ApiProperty({ example: 40.7128, description: 'Origin latitude' })
  @IsNumber()
  originLat: number;

  @ApiProperty({ example: -74.006, description: 'Origin longitude' })
  @IsNumber()
  originLng: number;

  @ApiProperty({ example: 'Boston', description: 'Destination location name' })
  @IsString()
  @MinLength(1)
  destinationName: string;

  @ApiProperty({ example: 42.3601, description: 'Destination latitude' })
  @IsNumber()
  destinationLat: number;

  @ApiProperty({ example: -71.0589, description: 'Destination longitude' })
  @IsNumber()
  destinationLng: number;

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Departure date and time' })
  @IsDateString()
  departureDate: string;

  @ApiProperty({ example: 3, description: 'Number of people needed', minimum: 1, maximum: 10 })
  @IsInt()
  @Min(1)
  @Max(10)
  peopleNeeded: number;

  @ApiProperty({ example: 150.0, description: 'Estimated total cost' })
  @IsNumber()
  @Min(0)
  estimatedCost: number;

  @ApiProperty({ example: 'Looking for people to share ride cost', description: 'Description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
