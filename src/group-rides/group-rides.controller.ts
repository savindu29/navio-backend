import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GroupRidesService } from './group-rides.service';
import { CreateGroupRidePostDto } from './dto/create-group-ride-post.dto';
import { JoinGroupRideDto } from './dto/join-group-ride.dto';
import { GroupRideStatus } from './entities/group-ride-post.entity';

@ApiTags('group-rides')
@Controller('group-rides')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GroupRidesController {
  constructor(private readonly groupRidesService: GroupRidesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a group ride post' })
  @ApiResponse({ status: 201, description: 'Group ride post created successfully' })
  create(@Request() req, @Body() createDto: CreateGroupRidePostDto) {
    return this.groupRidesService.create(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all group ride posts' })
  @ApiQuery({ name: 'status', required: false, enum: GroupRideStatus })
  @ApiResponse({ status: 200, description: 'List of group ride posts' })
  findAll(@Query('status') status?: GroupRideStatus) {
    return this.groupRidesService.findAll(status);
  }

  @Get('my-posts')
  @ApiOperation({ summary: 'Get my group ride posts' })
  @ApiResponse({ status: 200, description: 'List of my group ride posts' })
  findMyPosts(@Request() req) {
    return this.groupRidesService.findMyPosts(req.user.id);
  }

  @Get('my-participations')
  @ApiOperation({ summary: 'Get group rides I joined' })
  @ApiResponse({ status: 200, description: 'List of group rides I joined' })
  findMyParticipations(@Request() req) {
    return this.groupRidesService.findMyParticipations(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a group ride post by ID' })
  @ApiResponse({ status: 200, description: 'Group ride post details' })
  findOne(@Param('id') id: string) {
    return this.groupRidesService.findOne(id);
  }

  @Post(':id/join')
  @ApiOperation({ summary: 'Join a group ride post' })
  @ApiResponse({ status: 201, description: 'Successfully joined the group ride' })
  joinPost(@Request() req, @Param('id') postId: string) {
    return this.groupRidesService.joinPost(postId, req.user.id);
  }

  @Patch(':postId/participants/:participantId/approve')
  @ApiOperation({ summary: 'Approve a participant' })
  @ApiResponse({ status: 200, description: 'Participant approved' })
  approveParticipant(
    @Request() req,
    @Param('postId') postId: string,
    @Param('participantId') participantId: string,
  ) {
    return this.groupRidesService.approveParticipant(postId, participantId, req.user.id);
  }

  @Patch(':postId/participants/:participantId/reject')
  @ApiOperation({ summary: 'Reject a participant' })
  @ApiResponse({ status: 200, description: 'Participant rejected' })
  rejectParticipant(
    @Request() req,
    @Param('postId') postId: string,
    @Param('participantId') participantId: string,
  ) {
    return this.groupRidesService.rejectParticipant(postId, participantId, req.user.id);
  }

  @Patch(':id/leave')
  @ApiOperation({ summary: 'Leave a group ride post' })
  @ApiResponse({ status: 200, description: 'Successfully left the group ride' })
  leavePost(@Request() req, @Param('id') postId: string) {
    return this.groupRidesService.leavePost(postId, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a group ride post' })
  @ApiResponse({ status: 200, description: 'Group ride post cancelled' })
  cancelPost(@Request() req, @Param('id') id: string) {
    return this.groupRidesService.cancelPost(id, req.user.id);
  }
}
