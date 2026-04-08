import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupRidePost } from './entities/group-ride-post.entity';
import { GroupRideParticipant } from './entities/group-ride-participant.entity';
import { GroupRidesService } from './group-rides.service';
import { GroupRidesController } from './group-rides.controller';

@Module({
  imports: [TypeOrmModule.forFeature([GroupRidePost, GroupRideParticipant])],
  controllers: [GroupRidesController],
  providers: [GroupRidesService],
  exports: [GroupRidesService],
})
export class GroupRidesModule {}
