// src/modules/anomaly-detection/anomaly-detection.controller.ts
import { Controller, Post, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AnomalyDetectionService } from './anomaly-detection.service';
import { AnomalyEventResponseDto } from './dto/anomaly-event-response.dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';

@ApiTags('Anomaly Detection')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('anomalies')
export class AnomalyDetectionController {
  constructor(private readonly anomalyService: AnomalyDetectionService) {}

  @Post('detect')
  @ApiOperation({ summary: 'Run anomaly detection for a specific user' })
  @ApiResponse({
    status: 201,
    description: 'Anomalies detected successfully',
    type: [AnomalyEventResponseDto],
  })
  async detect(@LoginUser() user) {
    return this.anomalyService.detect(user?.id as string);
  }

  @Get()
  @ApiOperation({ summary: 'Fetch all anomaly events for a given user' })
  @ApiResponse({
    status: 200,
    description: 'List of anomaly events for the user',
    type: [AnomalyEventResponseDto],
  })
  async getAll(@LoginUser() user) {
    return this.anomalyService.findAllByUser(user?.id as string);
  }
}
