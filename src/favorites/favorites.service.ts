import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async addFavorite(userId: string, favoriteUserId: string): Promise<Favorite> {
    if (userId === favoriteUserId) {
      throw new BadRequestException('You cannot add yourself to favorites');
    }

    // Verify user exists
    const favoriteUser = await this.userRepository.findOne({
      where: { id: favoriteUserId },
    });

    if (!favoriteUser) {
      throw new NotFoundException('User not found');
    }

    // Check if already favorited
    const existingFavorite = await this.favoriteRepository.findOne({
      where: { userId, favoriteUserId },
    });

    if (existingFavorite) {
      throw new BadRequestException('User is already in your favorites');
    }

    const favorite = this.favoriteRepository.create({
      userId,
      favoriteUserId,
    });

    return this.favoriteRepository.save(favorite);
  }

  async removeFavorite(userId: string, favoriteUserId: string): Promise<void> {
    const favorite = await this.favoriteRepository.findOne({
      where: { userId, favoriteUserId },
    });

    if (!favorite) {
      throw new NotFoundException('User is not in your favorites');
    }

    await this.favoriteRepository.remove(favorite);
  }

  async getMyFavorites(userId: string): Promise<Favorite[]> {
    return this.favoriteRepository.find({
      where: { userId },
      relations: ['favoriteUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async isFavorite(userId: string, favoriteUserId: string): Promise<boolean> {
    const favorite = await this.favoriteRepository.findOne({
      where: { userId, favoriteUserId },
    });

    return !!favorite;
  }
}
