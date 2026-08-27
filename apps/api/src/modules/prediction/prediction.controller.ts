import { Controller, Get, Query, Logger, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PredictionService } from './prediction.service';
import { GenerateInsightDto } from './dto/generate-insight.dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';

@ApiTags('Prediction')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('prediction')
export class PredictionController {
  private readonly logger = new Logger(PredictionController.name);

  constructor(private readonly svc: PredictionService) {}

  @Get('insights')
  @ApiOperation({ summary: 'Generate prediction insights for a user' })
  @ApiResponse({ status: 200, description: 'Prediction report or error' })
  async generate(@Query() query: GenerateInsightDto, @LoginUser() user) {
    const { userId, windowDays } = query;
    this.logger.log(`HTTP /prediction/insights user=${userId} windowDays=${windowDays}`);
    return this.svc.generateInsightReport(userId, windowDays, user);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List prediction reports for a user' })
  async reports(@Query('userId') userId: string) {
    this.logger.log(`HTTP /prediction/reports user=${userId}`);
    return this.svc.getReportsForUser(userId);
  }
}
