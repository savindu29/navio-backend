import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsUUID,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateDriverRequestDto {
  @ApiProperty({ example: 'passenger-post-id', description: 'Passenger post ID' })
  @IsUUID()
  passengerPostId: string;

  @ApiProperty({ example: 'ride-id', description: 'Ride ID (your ride that matches)' })
  @IsUUID()
  rideId: string;

  @ApiProperty({ example: 20.0, description: 'Price per seat you are offering' })
  @IsNumber()
  @Min(0)
  pricePerSeat: number;

  @ApiProperty({ example: 'I can pick you up! Would you like to come with me?', description: 'Message to passenger', required: false })
  @IsOptional()
  @IsString()
  message?: string;
}
