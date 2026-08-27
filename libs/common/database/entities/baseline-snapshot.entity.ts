// baseline-snapshot.entity.ts
import { Entity, Column, ManyToOne, OneToMany, Index, CreateDateColumn } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { BaselinePercentile } from '@common/database/entities/baseline-percentile.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'baseline_snapshots' })
@Index(['userId', 'computedAt'])
export class BaselineSnapshot extends BaseEntity {
  @ManyToOne(() => User, (u) => u.baselineSnapshots, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'snapshot_type' })
  snapshotType: string;

  @CreateDateColumn({ name: 'computed_at' })
  computedAt: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'valid_from' })
  validFrom: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'valid_to' })
  validTo: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @OneToMany(() => BaselinePercentile, (p) => p.baselineSnapshot)
  percentiles: BaselinePercentile[];
}
