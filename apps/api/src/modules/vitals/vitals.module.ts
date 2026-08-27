import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VitalsController } from './vitals.controller';
import { VitalsService } from './vitals.service';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { User } from '@common/database/entities';
import { CacheModule } from '@common/cache/cache.module';
import { Product } from '@common/database/entities/product.entity';

@Module({
  imports: [CacheModule, TypeOrmModule.forFeature([VitalSample, BaselineSnapshot, User, Product])],
  controllers: [VitalsController],
  providers: [VitalsService],
})
export class VitalsModule {}
