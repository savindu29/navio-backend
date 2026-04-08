import {
  Controller,
  Get,
  Post,
  Delete,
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
import { FavoritesService } from './favorites.service';

@ApiTags('favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post(':userId')
  @ApiOperation({ summary: 'Add a user to favorites' })
  @ApiResponse({ status: 201, description: 'User added to favorites' })
  addFavorite(@Request() req, @Param('userId') favoriteUserId: string) {
    return this.favoritesService.addFavorite(req.user.id, favoriteUserId);
  }

  @Delete(':userId')
  @ApiOperation({ summary: 'Remove a user from favorites' })
  @ApiResponse({ status: 200, description: 'User removed from favorites' })
  removeFavorite(@Request() req, @Param('userId') favoriteUserId: string) {
    return this.favoritesService.removeFavorite(req.user.id, favoriteUserId);
  }

  @Get()
  @ApiOperation({ summary: 'Get my favorites' })
  @ApiResponse({ status: 200, description: 'List of favorite users' })
  getMyFavorites(@Request() req) {
    return this.favoritesService.getMyFavorites(req.user.id);
  }

  @Get('check/:userId')
  @ApiOperation({ summary: 'Check if a user is in favorites' })
  @ApiResponse({ status: 200, description: 'Favorite status' })
  checkFavorite(@Request() req, @Param('userId') favoriteUserId: string) {
    return this.favoritesService.isFavorite(req.user.id, favoriteUserId);
  }
}
