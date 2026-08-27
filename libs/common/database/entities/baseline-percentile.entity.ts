import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'baseline_percentiles' })
@Index(['baselineSnapshotId', 'parameter'])
export class BaselinePercentile extends BaseEntity {
  @ManyToOne(() => BaselineSnapshot, (s) => s.percentiles, { onDelete: 'CASCADE' })
  baselineSnapshot: BaselineSnapshot;

  @Column({ name: 'baseline_snapshot_id' })
  baselineSnapshotId: string;

  @Column()
  parameter: string;

  @Column({ type: 'float', nullable: true })
  p10: number;
  @Column({ type: 'float', nullable: true })
  p25: number;
  @Column({ type: 'float', nullable: true })
  median: number;
  @Column({ type: 'float', nullable: true })
  p75: number;
  @Column({ type: 'float', nullable: true })
  p90: number;

  @Column({ nullable: true, name: 'sample_count' })
  sampleCount: number;
}
