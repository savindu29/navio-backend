import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class AppleLoginDto {
  @ApiProperty({
    example: 'eyJraWQiOiJlWGF1...',
    description: 'Apple identity token (JWT)',
  })
  @IsString()
  @IsNotEmpty({ message: 'Identity token is required' })
  identityToken: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name (only on first login)',
    required: false,
  })
  firstName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name (only on first login)',
    required: false,
  })
  lastName?: string;
}
