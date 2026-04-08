import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsOptional,
  Min,
} from 'class-validator';

export class CounterOfferDto {
  @ApiProperty({ example: 23.0, description: 'New price offer', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({ example: 'Can you pick me up at the mall instead?', description: 'Route change request', required: false })
  @IsOptional()
  @IsString()
  routeChange?: string;

  @ApiProperty({ example: 40.7589, description: 'Alternative pickup latitude', required: false })
  @IsOptional()
  @IsNumber()
  altPickupLat?: number;

  @ApiProperty({ example: -73.985, description: 'Alternative pickup longitude', required: false })
  @IsOptional()
  @IsNumber()
  altPickupLng?: number;

  @ApiProperty({ example: 'I can do $23 per seat', description: 'Message/note', required: false })
  @IsOptional()
  @IsString()
  message?: string;
}
