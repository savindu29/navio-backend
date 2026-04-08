import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsInt,
  MinLength,
} from 'class-validator';

export class CreateForumCategoryDto {
  @ApiProperty({ example: 'General Discussion', description: 'Category name' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ example: 'general-discussion', description: 'Category slug' })
  @IsString()
  @MinLength(1)
  slug: string;

  @ApiProperty({ example: 'Discuss anything related to ride-sharing', description: 'Category description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '#FF5733', description: 'Category color', required: false })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ example: 'icon-name', description: 'Category icon', required: false })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ example: 0, description: 'Display order', required: false })
  @IsOptional()
  @IsInt()
  order?: number;
}
