import { Controller, Post, Body, Get, UseGuards, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BaselineService } from './baseline.service';
import { ComputeBaselineDto } from './dto/compute-baseline.dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';
import { FeelingDto } from './dto/feeling.dto';
import { User } from '@common/database/entities';
import { AlertDTO } from './dto/alert.dto';
import { CreateOrUpdateBaselineDto } from './dto';

@ApiTags('Baseline')
@Controller('baseline')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class BaselineController {
  constructor(private readonly baselineService: BaselineService) {}

  @Post('compute')
  @ApiOperation({ summary: 'Compute baseline snapshot for a user' })
  async compute(@Body() dto: ComputeBaselineDto) {
    return this.baselineService.computeUserBaseline(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get latest baseline snapshot for a user' })
  async latest(@LoginUser() loginUser: any) {
    const userId: string = loginUser?.id ?? '';
    return this.baselineService.getUserBaselines(userId);
  }

  @Post('feeling')
  async submitFeeling(@Body() dto: FeelingDto, @LoginUser() user: User) {
    return this.baselineService.submitDailyFeeling(dto, user);
  }

  @Post('alert')
  async sendAlter(@Body() dto: AlertDTO, @LoginUser() user: User) {
    return this.baselineService.sendReminder(user, dto);
  }

  @Put('custom-baseline')
  upsertBaseline(@LoginUser() user: User, @Body() dto: CreateOrUpdateBaselineDto) {
    return this.baselineService.upsertCustomBaseline(user.id, dto);
  }

  @Put('update/custom-baseline')
  updateCustomBaseLine(@LoginUser() user: User) {
    return this.baselineService.statusUpdateCustomBaseline(user.id);
  }
}
