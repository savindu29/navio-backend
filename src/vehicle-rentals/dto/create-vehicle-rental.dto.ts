import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsUUID,
  Min,
  MinLength,
} from 'class-validator';
import { RentalPeriod } from '../entities/vehicle-rental.entity';

export class CreateVehicleRentalDto {
  @ApiProperty({ example: 'vehicle-id', description: 'Vehicle ID' })
  @IsUUID()
  vehicleId: string;

  @ApiProperty({ example: 50.0, description: 'Price per period' })
  @IsNumber()
  @Min(0)
  pricePerPeriod: number;

  @ApiProperty({
    example: 'daily',
    description: 'Rental period type',
    enum: RentalPeriod,
  })
  @IsEnum(RentalPeriod)
  rentalPeriod: RentalPeriod;

  @ApiProperty({ example: 'Available for rent', description: 'Description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'New York', description: 'Pickup location' })
  @IsString()
  @MinLength(1)
  pickupLocation: string;

  @ApiProperty({ example: 40.7128, description: 'Pickup latitude', required: false })
  @IsOptional()
  @IsNumber()
  pickupLat?: number;

  @ApiProperty({ example: -74.006, description: 'Pickup longitude', required: false })
  @IsOptional()
  @IsNumber()
  pickupLng?: number;
}
