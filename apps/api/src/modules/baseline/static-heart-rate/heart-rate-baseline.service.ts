import { HeartRateBaseline } from '@common/database/entities/heart-rate-baseline.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { CreateHeartRateBaselineDto, UpdateHeartRateBaselineDto } from './dto';
import { HeartRateContext } from '@common/database/entities/enums';
import { seedStaticHeartRate } from '@common/utils/hr.static.seeder.helper';

@Injectable()
export class HeartRateBaselineService {
  constructor(
    @InjectRepository(HeartRateBaseline)
    private readonly repo: Repository<HeartRateBaseline>,
  ) {}

  async create(dto: CreateHeartRateBaselineDto) {
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  async findAll(context?: HeartRateContext) {
    const where: FindOptionsWhere<HeartRateBaseline> = context ? { context } : {};
    let staticHr = await this.repo.find({ where, order: { ageGroup: 'ASC' } });
    if (staticHr.length === 0) {
      await seedStaticHeartRate(this.repo);
      staticHr = await this.repo.find();
    }
    return staticHr;
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Baseline not found');
    return entity;
  }

  async update(id: string, dto: UpdateHeartRateBaselineDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.repo.remove(entity);
    return { success: true };
  }
}
