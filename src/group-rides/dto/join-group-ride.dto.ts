import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class JoinGroupRideDto {
  @ApiProperty({ example: 'group-ride-post-id', description: 'Group ride post ID' })
  @IsUUID()
  groupRidePostId: string;
}
