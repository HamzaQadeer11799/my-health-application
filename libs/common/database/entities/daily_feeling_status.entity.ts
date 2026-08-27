import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('daily_feeling_status')
@Index(['userId', 'date'], { unique: true })
export class DailyFeelingStatus extends BaseEntity {
  @Column()
  userId: string;

  @Column({ type: 'date' })
  date: string; // YYYY-MM-DD

  @Column({ type: 'boolean', nullable: true })
  isWell: boolean | null; // null = no response received

  @Column({ default: false })
  notificationSent: boolean; // whether reminder was sent for that day

  @Column({ type: 'timestamptz', nullable: true })
  notificationSentAt: Date;
}
