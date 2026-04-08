import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateForumPostDto {
  @ApiProperty({ example: 'category-id', description: 'Category ID' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 'Best routes for weekend trips', description: 'Post title' })
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty({ example: 'What are the best routes...', description: 'Post content' })
  @IsString()
  @MinLength(10)
  content: string;
}
