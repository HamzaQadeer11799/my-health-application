import { Entity, Column, ManyToOne, Index, CreateDateColumn } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { BaseEntity } from './base.entity';

@Entity('vital_samples')
@Index(['userId', 'parameter', 'recordedAt'])
@Index(['recordedAt'])
export class VitalSample extends BaseEntity {
  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (u) => u.id, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'batch_id', nullable: true })
  batchId?: string;

  @ManyToOne(() => DailyBatch, (b) => b.samples, { onDelete: 'CASCADE' })
  batch?: DailyBatch;

  @Column()
  parameter: string;

  @Column({ type: 'float' })
  value: number;

  @Column({ nullable: true })
  unit?: string;

  @Column({ name: 'recorded_at' })
  recordedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  context?: any;

  @CreateDateColumn({ name: 'ingested_at' })
  ingestedAt: Date;

  @Column({ type: 'boolean', default: false })
  isUsed: boolean;

  @Column({ name: 'product_id', nullable: true })
  productId?: string; // product linkage for multi-tenant apps
}
