import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePassengerPostDto {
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

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Desired departure date and time' })
  @IsDateString()
  departureDate: string;

  @ApiProperty({ example: 1, description: 'Number of seats needed', minimum: 1 })
  @IsInt()
  @Min(1)
  seatsNeeded: number;

  @ApiProperty({ example: 25.0, description: 'Maximum price willing to pay per seat', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPricePerSeat?: number;

  @ApiProperty({ example: 'Looking for a ride to Boston', description: 'Post description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
