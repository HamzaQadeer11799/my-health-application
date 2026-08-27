import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { BaselinePercentile } from '@common/database/entities/baseline-percentile.entity';

@Injectable()
export class BaselineRepository {
  constructor(
    @InjectRepository(BaselineSnapshot)
    private readonly snapshotRepo: Repository<BaselineSnapshot>,
    @InjectRepository(BaselinePercentile)
    private readonly percentileRepo: Repository<BaselinePercentile>,
  ) {}

  async createSnapshot(userId: string, snapshotType: string) {
    const snapshot = this.snapshotRepo.create({
      userId,
      snapshotType,
      validFrom: new Date(),
    });
    return this.snapshotRepo.save(snapshot);
  }

  async savePercentiles(snapshotId: string, metrics: any[]) {
    const entities = this.percentileRepo.create(
      metrics.map((m) => ({ baselineSnapshotId: snapshotId, ...m })),
    );
    return this.percentileRepo.save(entities);
  }

  async findLatestSnapshot(userId: string) {
    return this.snapshotRepo.findOne({
      where: { userId },
      order: { computedAt: 'DESC' },
      relations: ['percentiles'],
    });
  }
}
