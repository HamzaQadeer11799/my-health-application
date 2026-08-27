import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'sleep_segments' })
@Index(['userId', 'startTs', 'endTs'])
export class SleepSegment extends BaseEntity {
  @ManyToOne(() => DailyBatch, (b) => b.sleepSegments, { onDelete: 'CASCADE' })
  batch: DailyBatch;

  @Column({ name: 'batch_id' })
  batchId: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ type: 'timestamptz', name: 'start_ts' })
  startTs: Date;

  @Column({ type: 'timestamptz', name: 'end_ts' })
  endTs: Date;

  @Column()
  stage: string;

  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, any>;
}
