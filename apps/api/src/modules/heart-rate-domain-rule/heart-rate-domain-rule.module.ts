import { Module } from '@nestjs/common';
import { HeartRateDomainRuleService } from './heart-rate-domain-rule.service';
import { HeartRateDomainRuleController } from './heart-rate-domain-rule.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HeartRateDomainRule } from '@common/database/entities/hr-domain-rules.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HeartRateDomainRule])],
  controllers: [HeartRateDomainRuleController],
  providers: [HeartRateDomainRuleService],
})
export class HeartRateDomainRuleModule {}
