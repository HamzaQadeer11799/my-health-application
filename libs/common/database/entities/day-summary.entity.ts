import { Entity, Column, ManyToOne, Index, CreateDateColumn } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'day_summaries' })
@Index(['userId', 'dayId'])
export class DaySummary extends BaseEntity {
  @ManyToOne(() => User, (u) => u.id, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'day_id' })
  dayId: string;

  @Column({ type: 'jsonb', name: 'summary_json' })
  summaryJson: Record<string, any>;

  @CreateDateColumn({ name: 'computed_at' })
  computedAt: Date;
}
