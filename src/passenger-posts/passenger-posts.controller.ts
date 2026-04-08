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
import { PassengerPostsService } from './passenger-posts.service';
import { CreatePassengerPostDto } from './dto/create-passenger-post.dto';
import { PassengerPostStatus } from './entities/passenger-post.entity';

@ApiTags('passenger-posts')
@Controller('passenger-posts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PassengerPostsController {
  constructor(private readonly passengerPostsService: PassengerPostsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a passenger post (I need to go from A to B)' })
  @ApiResponse({ status: 201, description: 'Passenger post created successfully' })
  create(@Request() req, @Body() createDto: CreatePassengerPostDto) {
    return this.passengerPostsService.create(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all passenger posts' })
  @ApiQuery({ name: 'status', required: false, enum: PassengerPostStatus })
  @ApiResponse({ status: 200, description: 'List of passenger posts' })
  findAll(@Query('status') status?: PassengerPostStatus) {
    return this.passengerPostsService.findAll(status);
  }

  @Get('my-posts')
  @ApiOperation({ summary: 'Get my passenger posts' })
  @ApiResponse({ status: 200, description: 'List of my passenger posts' })
  findMyPosts(@Request() req) {
    return this.passengerPostsService.findMyPosts(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a passenger post by ID' })
  @ApiResponse({ status: 200, description: 'Passenger post details' })
  findOne(@Param('id') id: string) {
    return this.passengerPostsService.findOne(id);
  }

  @Patch(':postId/requests/:requestId/accept')
  @ApiOperation({ summary: 'Accept a driver request' })
  @ApiResponse({ status: 200, description: 'Driver request accepted' })
  acceptDriverRequest(@Request() req, @Param('postId') postId: string, @Param('requestId') requestId: string) {
    return this.passengerPostsService.acceptDriverRequest(requestId, req.user.id);
  }

  @Patch(':postId/requests/:requestId/reject')
  @ApiOperation({ summary: 'Reject a driver request' })
  @ApiResponse({ status: 200, description: 'Driver request rejected' })
  rejectDriverRequest(@Request() req, @Param('postId') postId: string, @Param('requestId') requestId: string) {
    return this.passengerPostsService.rejectDriverRequest(requestId, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a passenger post' })
  @ApiResponse({ status: 200, description: 'Passenger post cancelled' })
  cancelPost(@Request() req, @Param('id') id: string) {
    return this.passengerPostsService.cancelPost(id, req.user.id);
  }
}
