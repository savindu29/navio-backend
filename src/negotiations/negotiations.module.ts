import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NegotiationHistory } from './entities/negotiation-history.entity';
import { RideRequest } from '../rides/entities/ride-request.entity';
import { DriverRequest } from '../passenger-posts/entities/driver-request.entity';
import { NegotiationsService } from './negotiations.service';
import { NegotiationsController } from './negotiations.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      NegotiationHistory,
      RideRequest,
      DriverRequest,
    ]),
  ],
  controllers: [NegotiationsController],
  providers: [NegotiationsService],
  exports: [NegotiationsService],
})
export class NegotiationsModule {}
