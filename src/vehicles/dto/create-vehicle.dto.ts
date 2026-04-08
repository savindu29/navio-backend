import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsOptional,
  MinLength,
  MaxLength,
} from 'class-validator';
import { VehicleType } from '../entities/vehicle.entity';

export class CreateVehicleDto {
  @ApiProperty({ example: 'Toyota', description: 'Vehicle make/brand' })
  @IsString()
  @MinLength(1, { message: 'Make is required' })
  @MaxLength(50, { message: 'Make must not exceed 50 characters' })
  make: string;

  @ApiProperty({ example: 'Camry', description: 'Vehicle model' })
  @IsString()
  @MinLength(1, { message: 'Model is required' })
  @MaxLength(50, { message: 'Model must not exceed 50 characters' })
  model: string;

  @ApiProperty({ example: 2020, description: 'Vehicle year', minimum: 1900, maximum: 2100 })
  @IsInt()
  @Min(1900, { message: 'Year must be at least 1900' })
  @Max(2100, { message: 'Year must not exceed 2100' })
  year: number;

  @ApiProperty({ example: 'ABC-1234', description: 'License plate number' })
  @IsString()
  @MinLength(2, { message: 'License plate is required' })
  @MaxLength(20, { message: 'License plate must not exceed 20 characters' })
  licensePlate: string;

  @ApiProperty({
    example: 'sedan',
    description: 'Vehicle type',
    enum: VehicleType,
  })
  @IsEnum(VehicleType, { message: 'Invalid vehicle type' })
  vehicleType: VehicleType;

  @ApiProperty({ example: 'Blue', description: 'Vehicle color', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(30, { message: 'Color must not exceed 30 characters' })
  color?: string;

  @ApiProperty({ example: 4, description: 'Total number of seats', minimum: 2, maximum: 50 })
  @IsInt()
  @Min(2, { message: 'Vehicle must have at least 2 seats' })
  @Max(50, { message: 'Vehicle cannot have more than 50 seats' })
  totalSeats: number;

  @ApiProperty({
    example: 'VIN123456789',
    description: 'Vehicle Identification Number',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'VIN must not exceed 50 characters' })
  vin?: string;
}
