import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiQuery, ApiResponse, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VitalsService } from './vitals.service';
import { GetVitalTrendsDto } from './dto';
import { ParameterEnum } from '@common/database/entities/enums';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';
import { User } from '@common/database/entities';

@ApiTags('Vitals')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('vitals')
export class VitalsController {
  constructor(private readonly vitalsService: VitalsService) {}

  // 🩺 Latest vitals for dashboard header
  @Get('latest')
  async getLatestVitals(@LoginUser() user) {
    return this.vitalsService.getLatestVitals(user?.id as string);
  }

  // 📊 7-day baseline summary
  @Get('baseline-summary')
  async getBaselineSummary(@LoginUser() user) {
    return this.vitalsService.getBaselineSummary(user?.id as string);
  }

  // 📊 7-day baseline summary
  @Get('is-health-data-available')
  async isHealthDataAvailable(@LoginUser() user: User) {
    return this.vitalsService.isHealthDataAvailable(user);
  }

  // 📈 Trend data for charts
  @Get('trends/:parameter')
  @ApiResponse({ status: 200, description: 'Return trend data for parameter' })
  async getVitalTrends(
    @Param('parameter') parameter: ParameterEnum,
    @Query() query: GetVitalTrendsDto,
    @LoginUser() user,
  ) {
    return this.vitalsService.getVitalTrends(parameter, query, user?.id as string);
  }

  @Get(':productId')
  @ApiOperation({ summary: 'Get vitals by user and product' })
  @ApiQuery({ name: 'parameter', enum: ParameterEnum, required: false })
  @ApiResponse({ status: 200, description: 'Filtered vitals list' })
  async getVitals(
    @LoginUser() user,
    @Param('productId') productId: string,
    @Query('parameter') parameter?: ParameterEnum,
  ) {
    return this.vitalsService.getVitalsByUserAndProduct(user?.id as string, productId, parameter);
  }
}
