import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsDateString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateRentalBookingDto {
  @ApiProperty({ example: 'rental-id', description: 'Vehicle rental ID' })
  @IsUUID()
  rentalId: string;

  @ApiProperty({ example: '2024-12-25T10:00:00Z', description: 'Start date and time' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2024-12-26T10:00:00Z', description: 'End date and time' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: 1, description: 'Number of periods', minimum: 1 })
  @IsInt()
  @Min(1)
  numberOfPeriods: number;
}
