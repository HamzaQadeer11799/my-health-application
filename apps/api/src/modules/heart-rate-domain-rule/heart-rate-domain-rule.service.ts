import { HeartRateDomainRule } from '@common/database/entities/hr-domain-rules.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateHRRuleDto } from './dto/create.hr.domain.dto';
import { Gender, HRDomainType } from '@common/database/entities/enums';
import { seedHeartRateDomainRules } from '@common/utils/hr.domain.rule.seeder.helper';

@Injectable()
export class HeartRateDomainRuleService {
  constructor(
    @InjectRepository(HeartRateDomainRule)
    private readonly hrDomainRuleReo: Repository<HeartRateDomainRule>,
  ) {}

  async findByContext(
    domainType: HRDomainType,
    gender: Gender,
    ageTier: string,
    bmiCategory: string,
  ) {
    return this.hrDomainRuleReo.findOne({
      where: { domainType, gender, ageTier, bmiCategory },
    });
  }

  async createOrUpdateRule(dto: CreateHRRuleDto) {
    const existing = await this.hrDomainRuleReo.findOne({
      where: {
        domainType: dto.domainType,
        gender: dto.gender,
        ageTier: dto.ageTier,
        bmiCategory: dto.bmiCategory,
      },
    });

    if (existing) {
      Object.assign(existing, dto);
      return this.hrDomainRuleReo.save(existing);
    } else {
      return this.hrDomainRuleReo.save(this.hrDomainRuleReo.create(dto));
    }
  }

  async getAll() {
    let hrDomain = await this.hrDomainRuleReo.find();

    if (hrDomain.length === 0) {
      await seedHeartRateDomainRules(this.hrDomainRuleReo);
      hrDomain = await this.hrDomainRuleReo.find();
    }

    return hrDomain;
  }
}
