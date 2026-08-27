import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiQuery } from '@nestjs/swagger';
import { HeartRateBaselineService } from './heart-rate-baseline.service';
import { CreateHeartRateBaselineDto, UpdateHeartRateBaselineDto } from './dto';
import { HeartRateContext } from '@common/database/entities/enums';

@ApiTags('Heart Rate Baselines')
@Controller('heart-rate-baselines')
export class HeartRateBaselineController {
  constructor(private readonly service: HeartRateBaselineService) {}

  @Post()
  async create(@Body() dto: CreateHeartRateBaselineDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'context', required: false, enum: HeartRateContext })
  async findAll(@Query('context') context?: HeartRateContext) {
    return this.service.findAll(context);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateHeartRateBaselineDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
