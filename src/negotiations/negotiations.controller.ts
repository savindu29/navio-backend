import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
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
import { NegotiationsService } from './negotiations.service';
import { CounterOfferDto } from './dto/counter-offer.dto';
import { NegotiationType } from './entities/negotiation-history.entity';

@ApiTags('negotiations')
@Controller('negotiations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NegotiationsController {
  constructor(private readonly negotiationsService: NegotiationsService) {}

  // Ride Request Negotiations (Passenger to Driver)
  @Post('ride-requests/:requestId/counter-offer')
  @ApiOperation({ summary: 'Counter-offer on a ride request (price/route negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean, description: 'true if counter-offering as driver, false if as passenger' })
  @ApiResponse({ status: 200, description: 'Counter-offer sent successfully' })
  counterOfferRideRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
    @Body() counterOfferDto: CounterOfferDto,
  ) {
    return this.negotiationsService.counterOfferRideRequest(
      requestId,
      req.user.id,
      counterOfferDto,
      isDriver === 'true',
    );
  }

  @Patch('ride-requests/:requestId/accept')
  @ApiOperation({ summary: 'Accept a ride request (after negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Request accepted' })
  acceptRideRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
  ) {
    return this.negotiationsService.acceptRideRequest(requestId, req.user.id, isDriver === 'true');
  }

  @Patch('ride-requests/:requestId/reject')
  @ApiOperation({ summary: 'Reject a ride request (after negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Request rejected' })
  rejectRideRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
  ) {
    return this.negotiationsService.rejectRideRequest(requestId, req.user.id, isDriver === 'true');
  }

  // Driver Request Negotiations (Driver to Passenger)
  @Post('driver-requests/:requestId/counter-offer')
  @ApiOperation({ summary: 'Counter-offer on a driver request (price/route negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Counter-offer sent successfully' })
  counterOfferDriverRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
    @Body() counterOfferDto: CounterOfferDto,
  ) {
    return this.negotiationsService.counterOfferDriverRequest(
      requestId,
      req.user.id,
      counterOfferDto,
      isDriver === 'true',
    );
  }

  @Patch('driver-requests/:requestId/accept')
  @ApiOperation({ summary: 'Accept a driver request (after negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Request accepted' })
  acceptDriverRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
  ) {
    return this.negotiationsService.acceptDriverRequest(requestId, req.user.id, isDriver === 'true');
  }

  @Patch('driver-requests/:requestId/reject')
  @ApiOperation({ summary: 'Reject a driver request (after negotiation)' })
  @ApiQuery({ name: 'isDriver', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Request rejected' })
  rejectDriverRequest(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('isDriver') isDriver: string,
  ) {
    return this.negotiationsService.rejectDriverRequest(requestId, req.user.id, isDriver === 'true');
  }

  // Negotiation History
  @Get('history/:requestType/:requestId')
  @ApiOperation({ summary: 'Get negotiation history for a request' })
  @ApiResponse({ status: 200, description: 'Negotiation history' })
  getNegotiationHistory(
    @Request() req,
    @Param('requestType') requestType: NegotiationType,
    @Param('requestId') requestId: string,
  ) {
    return this.negotiationsService.getNegotiationHistory(requestId, requestType, req.user.id);
  }
}
