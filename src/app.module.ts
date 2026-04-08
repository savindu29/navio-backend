import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { RidesModule } from './rides/rides.module';
import { MapsModule } from './maps/maps.module';
import { GroupRidesModule } from './group-rides/group-rides.module';
import { VehicleRentalsModule } from './vehicle-rentals/vehicle-rentals.module';
import { ReviewsModule } from './reviews/reviews.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TrustRatingsModule } from './trust-ratings/trust-ratings.module';
import { FavoritesModule } from './favorites/favorites.module';
import { LocationTrackingModule } from './location-tracking/location-tracking.module';
import { PassengerPostsModule } from './passenger-posts/passenger-posts.module';
import { ForumModule } from './forum/forum.module';
import { NegotiationsModule } from './negotiations/negotiations.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', '1234'),
        database: configService.get<string>('DB_NAME', 'navio'),
        autoLoadEntities: true,
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    VehiclesModule,
    RidesModule,
    MapsModule,
    GroupRidesModule,
    VehicleRentalsModule,
    ReviewsModule,
    DashboardModule,
    TrustRatingsModule,
    FavoritesModule,
    LocationTrackingModule,
    PassengerPostsModule,
    ForumModule,
    NegotiationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
