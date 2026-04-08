import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsOptional,
  MinLength,
} from 'class-validator';

export class CreateForumCommentDto {
  @ApiProperty({ example: 'post-id', description: 'Post ID' })
  @IsUUID()
  postId: string;

  @ApiProperty({ example: 'Great post! I agree...', description: 'Comment content' })
  @IsString()
  @MinLength(1)
  content: string;

  @ApiProperty({ example: 'parent-comment-id', description: 'Parent comment ID (for replies)', required: false })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
