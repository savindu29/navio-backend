import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TrustRatingsService } from './trust-ratings.service';
import { CreateTrustRatingDto } from './dto/create-trust-rating.dto';

@ApiTags('trust-ratings')
@Controller('trust-ratings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TrustRatingsController {
  constructor(private readonly trustRatingsService: TrustRatingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a trust rating for a completed ride' })
  @ApiResponse({ status: 201, description: 'Trust rating created successfully' })
  create(@Request() req, @Body() createDto: CreateTrustRatingDto) {
    return this.trustRatingsService.create(req.user.id, createDto);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get trust rating for a user' })
  @ApiResponse({ status: 200, description: 'User trust rating' })
  getUserTrustRating(@Param('userId') userId: string) {
    return this.trustRatingsService.getUserTrustRating(userId);
  }

  @Get('my-ratings')
  @ApiOperation({ summary: 'Get my trust ratings (given and received)' })
  @ApiResponse({ status: 200, description: 'My trust ratings' })
  findMyRatings(@Request() req) {
    return this.trustRatingsService.findMyRatings(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a trust rating by ID' })
  @ApiResponse({ status: 200, description: 'Trust rating details' })
  findOne(@Param('id') id: string) {
    return this.trustRatingsService.findOne(id);
  }
}
