import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'daylight_minutes' })
@Index(['userId', 'recordedAt'])
export class DaylightMinute extends BaseEntity {
  @ManyToOne(() => DailyBatch, (b) => b.daylightMinutes, { onDelete: 'CASCADE' })
  batch: DailyBatch;

  @Column({ name: 'batch_id' })
  batchId: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ type: 'int' })
  value: number;

  @Column({ type: 'timestamptz', name: 'recorded_at' })
  recordedAt: Date;
}
