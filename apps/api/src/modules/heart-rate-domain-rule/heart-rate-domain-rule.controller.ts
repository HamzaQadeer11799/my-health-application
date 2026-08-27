import { Body, Controller, Get, Post } from '@nestjs/common';
import { HeartRateDomainRuleService } from './heart-rate-domain-rule.service';
import { CreateHRRuleDto } from './dto/create.hr.domain.dto';

@Controller('hr-rules')
export class HeartRateDomainRuleController {
  constructor(private readonly hrService: HeartRateDomainRuleService) {}

  @Get()
  async list() {
    return this.hrService.getAll();
  }

  @Post()
  async createOrUpdate(@Body() dto: CreateHRRuleDto) {
    return this.hrService.createOrUpdateRule(dto);
  }
}
