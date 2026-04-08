import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  Max,
} from 'class-validator';

export class UpdateLocationDto {
  @ApiProperty({ example: 'ride-id', description: 'Ride ID' })
  @IsUUID()
  rideId: string;

  @ApiProperty({ example: 40.7128, description: 'Latitude' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: -74.006, description: 'Longitude' })
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: 60.5, description: 'Speed in km/h', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  speed?: number;

  @ApiProperty({ example: 90.5, description: 'Bearing/heading in degrees (0-360)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(360)
  bearing?: number;

  @ApiProperty({ example: 10.5, description: 'Accuracy in meters', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  accuracy?: number;
}
