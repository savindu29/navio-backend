import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassengerPost } from './entities/passenger-post.entity';
import { DriverRequest } from './entities/driver-request.entity';
import { Ride } from '../rides/entities/ride.entity';
import { PassengerPostsService } from './passenger-posts.service';
import { DriverRequestsService } from './driver-requests.service';
import { PassengerPostsController } from './passenger-posts.controller';
import { DriverRequestsController } from './driver-requests.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PassengerPost, DriverRequest, Ride])],
  controllers: [PassengerPostsController, DriverRequestsController],
  providers: [PassengerPostsService, DriverRequestsService],
  exports: [PassengerPostsService, DriverRequestsService],
})
export class PassengerPostsModule {}
