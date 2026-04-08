import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersProfileService } from './users-profile.service';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersProfileController {
  constructor(private readonly usersProfileService: UsersProfileService) {}

  @Get('profile/:userId')
  @ApiOperation({ summary: 'Get user profile with schedule and current rides' })
  @ApiResponse({ status: 200, description: 'User profile details' })
  getUserProfile(@Request() req, @Param('userId') userId: string) {
    return this.usersProfileService.getUserProfile(userId, req.user.id);
  }

  @Get('profile/me')
  @ApiOperation({ summary: 'Get my own profile' })
  @ApiResponse({ status: 200, description: 'My profile details' })
  getMyProfile(@Request() req) {
    return this.usersProfileService.getUserProfile(req.user.id, req.user.id);
  }
}
